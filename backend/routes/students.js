const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Settings = require('../models/Settings');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

const uploadFields = upload.fields([
  { name: 'studentPhoto', maxCount: 1 },
  { name: 'birthCertificate', maxCount: 1 },
  { name: 'transferCertificate', maxCount: 1 },
  { name: 'marksheet', maxCount: 1 }
]);

const CLASS_SEAT_LIMITS = {
  'LKG': 40, 'UKG': 40,
  'Class 1': 45, 'Class 2': 45, 'Class 3': 45, 'Class 4': 45, 'Class 5': 45,
  'Class 6': 50, 'Class 7': 50, 'Class 8': 50, 'Class 9': 50, 'Class 10': 50,
  'Class 11': 60, 'Class 12': 60
};

// ─── ALL /meta/* routes MUST come before /:id ───────────────────────────────

// GET admission number config + last used
router.get('/meta/admission-config', protect, async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'admissionNumberConfig' });
    const config = setting?.value || { prefix: 'ADM', startNumber: 1, currentNumber: 1, year: new Date().getFullYear() };
    const last = await Student.findOne().sort({ createdAt: -1 }).select('admissionNumber');
    res.json({ success: true, config, lastAdmissionNumber: last?.admissionNumber || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST save admission number config (admin only)
router.post('/meta/admission-config', protect, adminOnly, async (req, res) => {
  try {
    const { prefix, startNumber, year } = req.body;
    const config = {
      prefix: (prefix || 'ADM').toUpperCase().trim(),
      startNumber: parseInt(startNumber) || 1,
      currentNumber: parseInt(startNumber) || 1,
      year: parseInt(year) || new Date().getFullYear()
    };
    await Settings.findOneAndUpdate(
      { key: 'admissionNumberConfig' },
      { value: config },
      { upsert: true, new: true }
    );
    res.json({ success: true, config, message: 'Configuration saved. Next admission number: ' + config.prefix + config.year + String(config.currentNumber).padStart(4, '0') });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET next suggested admission number
router.get('/meta/next-admission-number', protect, async (req, res) => {
  try {
    const setting = await Settings.findOne({ key: 'admissionNumberConfig' });
    const config = setting?.value || { prefix: 'ADM', currentNumber: 1, year: new Date().getFullYear() };
    const num = String(config.currentNumber).padStart(4, '0');
    const suggested = `${config.prefix}${config.year}${num}`;
    res.json({ success: true, suggested });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET seat availability
router.get('/meta/seats', protect, async (req, res) => {
  try {
    const admissions = await Student.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$classApplyingFor', count: { $sum: 1 } } }
    ]);
    const seatData = Object.entries(CLASS_SEAT_LIMITS).map(([cls, total]) => {
      const admitted = admissions.find(a => a._id === cls)?.count || 0;
      return { class: cls, total, admitted, available: total - admitted };
    });
    res.json({ success: true, seats: seatData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── CRUD routes ─────────────────────────────────────────────────────────────

// GET all students with search/filter/pagination
router.get('/', protect, async (req, res) => {
  try {
    const { search, class: cls, gender, feeStatus, page = 1, limit = 15 } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { admissionNumber: { $regex: search, $options: 'i' } },
        { studentName: { $regex: search, $options: 'i' } },
        { parentPhone: { $regex: search, $options: 'i' } }
      ];
    }
    if (cls) query.classApplyingFor = cls;
    if (gender) query.gender = gender;
    if (feeStatus) query.feeStatus = feeStatus;

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({ success: true, students, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single student
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('createdBy', 'name');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST create student
router.post('/', protect, uploadFields, async (req, res) => {
  try {
    const data = { ...req.body, createdBy: req.user._id };

    // Cloudinary file URLs
    if (req.files) {
      if (req.files.studentPhoto) {
        data.studentPhoto = req.files.studentPhoto[0].path;
        data.studentPhotoPublicId = req.files.studentPhoto[0].filename;
      }
      if (req.files.birthCertificate) {
        data.birthCertificate = req.files.birthCertificate[0].path;
        data.birthCertificatePublicId = req.files.birthCertificate[0].filename;
      }
      if (req.files.transferCertificate) {
        data.transferCertificate = req.files.transferCertificate[0].path;
        data.transferCertificatePublicId = req.files.transferCertificate[0].filename;
      }
      if (req.files.marksheet) {
        data.marksheet = req.files.marksheet[0].path;
        data.marksheetPublicId = req.files.marksheet[0].filename;
      }
    }

    // Auto-calc fee status
    const totalFee = parseFloat(data.totalFee) || 0;
    const feePaid = parseFloat(data.feePaid) || 0;
    if (totalFee > 0) {
      if (feePaid >= totalFee) data.feeStatus = 'Paid';
      else if (feePaid > 0) data.feeStatus = 'Partial';
      else data.feeStatus = 'Pending';
    }

    // Increment the counter after successful save
    const student = await Student.create(data);
    await Settings.findOneAndUpdate(
      { key: 'admissionNumberConfig' },
      { $inc: { 'value.currentNumber': 1 } }
    );

    res.status(201).json({ success: true, student });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Admission number already exists. Please enter a different number.' });
    }
    res.status(400).json({ success: false, message: error.message });
  }
});

// POST add fee payment entry
router.post('/:id/fees', protect, async (req, res) => {
  try {
    const { amount, description, receivedBy } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return res.status(400).json({ success: false, message: 'Invalid amount' });
    student.feeEntries.push({ amount: amt, description, receivedBy, date: new Date() });
    student.feePaid = (student.feePaid || 0) + amt;
    if (student.totalFee > 0) {
      if (student.feePaid >= student.totalFee) student.feeStatus = 'Paid';
      else student.feeStatus = 'Partial';
    }
    await student.save();
    res.json({ success: true, student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update student
router.put('/:id', protect, uploadFields, async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.files) {
      if (req.files.studentPhoto) { data.studentPhoto = req.files.studentPhoto[0].path; data.studentPhotoPublicId = req.files.studentPhoto[0].filename; }
      if (req.files.birthCertificate) { data.birthCertificate = req.files.birthCertificate[0].path; data.birthCertificatePublicId = req.files.birthCertificate[0].filename; }
      if (req.files.transferCertificate) { data.transferCertificate = req.files.transferCertificate[0].path; data.transferCertificatePublicId = req.files.transferCertificate[0].filename; }
      if (req.files.marksheet) { data.marksheet = req.files.marksheet[0].path; data.marksheetPublicId = req.files.marksheet[0].filename; }
    }
    // Recalc fee status
    const totalFee = parseFloat(data.totalFee);
    const feePaid = parseFloat(data.feePaid);
    if (!isNaN(totalFee) && totalFee > 0) {
      if (!isNaN(feePaid) && feePaid >= totalFee) data.feeStatus = 'Paid';
      else if (!isNaN(feePaid) && feePaid > 0) data.feeStatus = 'Partial';
      else data.feeStatus = 'Pending';
    }
    const student = await Student.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE student
router.delete('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

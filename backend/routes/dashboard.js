const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { protect } = require('../middleware/auth');

router.get('/stats', protect, async (req, res) => {
  try {
    const [total, boys, girls, byClass, byFee, recent] = await Promise.all([
      Student.countDocuments({ status: 'Active' }),
      Student.countDocuments({ status: 'Active', gender: 'Male' }),
      Student.countDocuments({ status: 'Active', gender: 'Female' }),
      Student.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$classApplyingFor', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Student.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$feeStatus', count: { $sum: 1 } } }
      ]),
      Student.find({ status: 'Active' })
        .sort({ createdAt: -1 })
        .limit(8)
        .select('admissionNumber studentName classApplyingFor gender feeStatus admissionDate studentPhoto')
    ]);

    // Monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthly = await Student.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({ success: true, stats: { total, boys, girls, byClass, byFee, recent, monthly } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

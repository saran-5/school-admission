const mongoose = require('mongoose');

const feeEntrySchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  description: { type: String, trim: true },
  receivedBy: { type: String, trim: true }
}, { _id: true });

const studentSchema = new mongoose.Schema({
  admissionNumber: { type: String, unique: true, required: true, trim: true },
  studentName: { type: String, required: true, trim: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  dateOfBirth: { type: Date, required: true },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''] },
  aadhaarNumber: { type: String, trim: true },
  fatherName: { type: String, required: true, trim: true },
  motherName: { type: String, required: true, trim: true },
  parentPhone: { type: String, required: true, trim: true },
  parentOccupation: { type: String, trim: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  district: { type: String, required: true },
  pincode: { type: String, required: true },
  previousSchool: { type: String, trim: true },
  previousMarks: { type: Number, min: 0, max: 100 },
  classApplyingFor: { type: String, required: true },
  admissionDate: { type: Date, default: Date.now },
  // Fee tracking
  totalFee: { type: Number, default: 0 },
  feePaid: { type: Number, default: 0 },
  feeStatus: { type: String, enum: ['Paid', 'Pending', 'Partial'], default: 'Pending' },
  feeEntries: [feeEntrySchema],
  // File URLs (Cloudinary)
  studentPhoto: { type: String },
  studentPhotoPublicId: { type: String },
  birthCertificate: { type: String },
  birthCertificatePublicId: { type: String },
  transferCertificate: { type: String },
  transferCertificatePublicId: { type: String },
  marksheet: { type: String },
  marksheetPublicId: { type: String },
  // Status
  status: { type: String, enum: ['Active', 'Inactive', 'Left'], default: 'Active' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);

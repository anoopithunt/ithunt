import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const SalaryCreditSchema = new mongoose.Schema({
  id: { type: String, required: true },
  period: { type: String, required: true },
  creditDate: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  note: { type: String, default: '' },
  recordedBy: { type: String, default: '' },
  createdAt: { type: String, required: true }
}, { _id: false });

const EmployeeLeaveSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['earned', 'casual', 'sick', 'unpaid', 'other'], required: true },
  startDate: { type: String, required: true },
  days: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['pending', 'approved'], required: true },
  note: { type: String, default: '' },
  recordedBy: { type: String, default: '' },
  createdAt: { type: String, required: true }
}, { _id: false });

const EmployeePointSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['merit', 'demerit'], required: true },
  category: { type: String, required: true },
  points: { type: Number, required: true, min: 0 },
  date: { type: String, required: true },
  note: { type: String, required: true },
  recordedBy: { type: String, default: '' },
  createdAt: { type: String, required: true }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  userId: { type: String, unique: true, sparse: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  role: { 
    type: String, 
    enum: [
      'student', 
      'admin', 
      'superadmin', 
      'faculty', 
      'teacher', 
      'tech-lead', 
      'developer', 
      'senior-developer', 
      'intern', 
      'staff', 
      'accountant'
    ], 
    default: 'student' 
  },
  designation: { type: String, default: '' },
  phone: { type: String, default: '' },
  joiningDate: { type: String, default: '' },
  experience: { type: String, default: '' },
  previousCompany: { type: String, default: '' },
  joiningSalary: { type: String, default: '' },
  salaryCredits: { type: [SalaryCreditSchema], default: [] },
  leaveRecords: { type: [EmployeeLeaveSchema], default: [] },
  meritDemeritRecords: { type: [EmployeePointSchema], default: [] },
  employmentTermsVersion: { type: String, default: '' },
  employmentTermsAcceptedAt: { type: String, default: '' },
  course: { type: String, default: '' },
  registrationNo: { type: String, default: '' },
  verified: { type: Boolean, default: true },
  status: { type: String, default: 'ACTIVE' },
  avatar: { type: String, default: '' },
}, { timestamps: true, strict: false });

UserSchema.pre('validate', function() {
  if (!this.name && this.fullName) this.name = this.fullName;
  if (!this.name && this.candidateName) this.name = this.candidateName;
  if (!this.userId && this.registrationNo) this.userId = this.registrationNo;
  if (!this.userId && this.enrollmentNumber) this.userId = this.enrollmentNumber;
});

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  if (typeof this.password === 'string' && (this.password.startsWith('$2a$') || this.password.startsWith('$2b$'))) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.models.User || mongoose.model('User', UserSchema);

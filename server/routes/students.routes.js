import { Router } from 'express';
import { dbAdapter } from '../services/dbAdapter.js';
import { generateToken, verifyToken, requireAdmin } from '../middleware/auth.js';
import { loginRateLimit } from '../middleware/loginRateLimit.js';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const router = Router();

const sanitizeRecord = (record) => {
  if (!record || typeof record !== 'object') return record;
  const safeRecord = { ...record };
  delete safeRecord.password;
  return safeRecord;
};

const isAdmin = (user) => ['admin', 'superadmin'].includes(String(user?.role || '').toLowerCase());

const getStudentIdentifiers = (...records) => [
  ...records.flatMap(record => [
    record?.id,
    record?.userId,
    record?.registrationNo,
    record?.registrationNumber,
    record?.enrollmentNumber,
    record?.email
  ])
].filter(Boolean).map(value => String(value).trim());

const matchesStudentIdentifier = (record, identifier) => {
  const target = String(identifier || '').trim().toLowerCase();
  return [
    record?.id,
    record?.userId,
    record?.registrationNo,
    record?.registrationNumber,
    record?.enrollmentNumber,
    record?.email
  ].some(value => String(value || '').trim().toLowerCase() === target);
};

const findStudentAndAdmission = async identifier => {
  let student = await dbAdapter.findById('students', identifier);
  if (!student) {
    student = (await dbAdapter.find('students')).find(record =>
      matchesStudentIdentifier(record, identifier)
    );
  }

  let admission = await dbAdapter.findById('admissions', identifier);
  if (!admission) {
    admission = (await dbAdapter.find('admissions')).find(record =>
      matchesStudentIdentifier(record, identifier) ||
      (student?.email && record.email?.toLowerCase() === student.email.toLowerCase())
    );
  }

  return { student, admission };
};

const getStudentFeeRecords = async (...records) => {
  const identifiers = getStudentIdentifiers(...records);
  if (!identifiers.length) return [];

  const normalizedIdentifiers = new Set(identifiers.map(value => value.toLowerCase()));
  const fees = await dbAdapter.find('fees', { studentId: { $in: identifiers } });
  return fees
    .filter(fee => normalizedIdentifiers.has(String(fee.studentId || '').trim().toLowerCase()))
    .map(toStudentFeeRecord);
};

const toStudentFeeRecord = fee => ({
  receiptNo: fee.receiptNo || fee.receiptNumber || '',
  course: fee.course || fee.courseName || '',
  amount: fee.amount || fee.amountPaid || '',
  paymentMode: fee.paymentMode || fee.mode || '',
  status: fee.status || '',
  paymentDate: fee.paymentDate || fee.date || fee.createdAt || ''
});

const parseCurrencyAmount = value => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const match = String(value || '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const amount = Number(match[0]);
  return Number.isFinite(amount) ? amount : null;
};

const isPaidFeeStatus = status => ['paid', 'verified & paid'].includes(
  String(status || '').trim().toLowerCase()
);

const getStudentFeeSummary = (student, admission, feeRecords) => {
  const rawTotalFee = student?.totalFee ?? admission?.totalFee;
  const parsedTotalFee = rawTotalFee === undefined || rawTotalFee === null || rawTotalFee === ''
    ? null
    : parseCurrencyAmount(rawTotalFee);
  let paidAmount = feeRecords
    .filter(fee => isPaidFeeStatus(fee.status))
    .reduce((sum, fee) => sum + (parseCurrencyAmount(fee.amount) || 0), 0);

  if (!feeRecords.length && isPaidFeeStatus(admission?.feeStatus)) {
    paidAmount = parseCurrencyAmount(admission.amountPaid) || 0;
  }

  return {
    totalFee: parsedTotalFee,
    paidAmount,
    balanceDue: parsedTotalFee === null ? null : Math.max(parsedTotalFee - paidAmount, 0)
  };
};

const getAttendanceRecords = student => Array.isArray(student?.attendanceRecords)
  ? student.attendanceRecords.map(record => ({
    date: record?.date || '',
    status: record?.status || '',
    subject: record?.subject || record?.session || ''
  }))
  : [];

const parseDateOnly = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
};

/**
 * GET /api/students
 */
router.get('/', verifyToken, requireAdmin, async (req, res) => {
  try {
    const list = (await dbAdapter.find('students')).map(sanitizeRecord);
    res.json({ success: true, data: list, students: list });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/students/profile
 */
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const email = req.user?.email;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Authenticated account email is missing.' });
    }

    const [student, admission, account] = await Promise.all([
      dbAdapter.findById('students', email),
      dbAdapter.findById('admissions', email),
      dbAdapter.findById('users', email)
    ]);

    const feeRecords = await getStudentFeeRecords(student, admission, account, req.user);
    const feeSummary = getStudentFeeSummary(student, admission, feeRecords);

    const profile = {
      id: req.user.id,
      userId: account?.userId || req.user.userId || '',
      email,
      role: req.user.role,
      name: student?.name || account?.name || admission?.candidateName || req.user.name || '',
      phone: student?.phone || student?.mobile || account?.phone || admission?.phone || '',
      address: student?.address || admission?.address || account?.address || '',
      district: student?.district || admission?.district || account?.district || '',
      gender: student?.gender || admission?.gender || account?.gender || '',
      dob: student?.dob || admission?.dob || account?.dob || '',
      guardianName: student?.guardianName || account?.guardianName || admission?.fatherName || '',
      guardianPhone: student?.guardianPhone || account?.guardianPhone || '',
      bio: student?.bio || account?.bio || '',
      course: student?.course || admission?.course || account?.course || req.user.course || '',
      registrationNo: student?.registrationNo || admission?.registrationNo ||
        account?.registrationNo || req.user.registrationNo || '',
      attendance: student?.attendance ?? null,
      attendanceRecords: getAttendanceRecords(student),
      feeRecords,
      feeSummary,
      verified: req.user.verified !== false,
      status: account?.status || student?.status || admission?.status || req.user.status || ''
    };

    res.json({ success: true, data: sanitizeRecord(profile) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Could not load your profile.' });
  }
});

/**
 * GET /api/students/:id
 */
router.get('/:id', verifyToken, async (req, res) => {
  try {
    let student = await dbAdapter.findById('students', req.params.id);
    if (!student) {
      student = await dbAdapter.findById('admissions', req.params.id);
    }
    if (!student) return res.status(404).json({ success: false, message: 'Student record not found' });
    const ownsStudentRecord = req.user?.email && student.email &&
      req.user.email.toLowerCase() === student.email.toLowerCase();
    if (!isAdmin(req.user) && !ownsStudentRecord) {
      return res.status(404).json({ success: false, message: 'Student record not found' });
    }
    const safeStudent = sanitizeRecord(student);
    res.json({ success: true, data: safeStudent, student: safeStudent });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/students/:id/records
 */
router.get('/:id/records', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { student, admission } = await findStudentAndAdmission(req.params.id);

    if (!student && !admission) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const feeRecords = await getStudentFeeRecords(student, admission);
    res.json({
      success: true,
      data: {
        feeRecords,
        feeSummary: getStudentFeeSummary(student, admission, feeRecords),
        attendance: student?.attendance ?? null,
        attendanceRecords: getAttendanceRecords(student)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Could not load student records.' });
  }
});

/**
 * POST /api/students/:id/fees
 */
router.post('/:id/fees', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { student, admission } = await findStudentAndAdmission(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
      return res.status(400).json({ success: false, message: 'Enter a valid fee amount greater than zero.' });
    }
    const paymentDate = parseDateOnly(req.body?.paymentDate);
    if (!paymentDate) {
      return res.status(400).json({ success: false, message: 'Enter a valid payment date.' });
    }
    const paymentModes = ['UPI', 'Cash', 'Bank transfer', 'Card', 'Other'];
    const paymentMode = String(req.body?.paymentMode || '').trim();
    if (!paymentModes.includes(paymentMode)) {
      return res.status(400).json({ success: false, message: 'Select a valid payment method.' });
    }
    const feeStatuses = ['Verified & Paid', 'Pending Verification'];
    const status = String(req.body?.status || '').trim();
    if (!feeStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Select a valid fee status.' });
    }

    const receiptNo = `REC-${Date.now()}-${randomBytes(3).toString('hex').toUpperCase()}`;
    const fee = await dbAdapter.create('fees', {
      studentId: student.userId || student.registrationNo || student.enrollmentNumber || student.id,
      studentName: student.name || student.fullName || admission?.candidateName || 'Student',
      course: student.course || admission?.course || '',
      receiptNo,
      receiptNumber: receiptNo,
      amount: `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
      paymentMode,
      status,
      paymentDate: paymentDate.toISOString(),
      date: req.body.paymentDate.split('-').reverse().join('/')
    });

    const feeRecords = await getStudentFeeRecords(student, admission);
    res.status(201).json({
      success: true,
      message: 'Fee record added.',
      data: {
        feeRecord: toStudentFeeRecord(fee),
        feeSummary: getStudentFeeSummary(student, admission, feeRecords)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Could not add fee record.' });
  }
});

/**
 * PATCH /api/students/:id/fee-total
 */
router.patch('/:id/fee-total', verifyToken, requireAdmin, async (req, res) => {
  try {
    const totalFee = Number(req.body?.totalFee);
    if (!Number.isFinite(totalFee) || totalFee <= 0 || totalFee > 1000000000) {
      return res.status(400).json({ success: false, message: 'Enter a total course fee greater than zero.' });
    }

    const { student, admission } = await findStudentAndAdmission(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const updatedStudent = await dbAdapter.update('students', student.id, { totalFee });
    if (admission) {
      await dbAdapter.update('admissions', admission.id, { totalFee });
    }
    const feeRecords = await getStudentFeeRecords(updatedStudent, admission);

    res.json({
      success: true,
      message: 'Total course fee updated.',
      data: {
        feeSummary: getStudentFeeSummary(updatedStudent, { ...admission, totalFee }, feeRecords)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Could not update total course fee.' });
  }
});

/**
 * POST /api/students/:id/attendance
 */
router.post('/:id/attendance', verifyToken, requireAdmin, async (req, res) => {
  try {
    const { student } = await findStudentAndAdmission(req.params.id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const date = req.body?.date;
    if (!parseDateOnly(date)) {
      return res.status(400).json({ success: false, message: 'Enter a valid attendance date.' });
    }
    const status = String(req.body?.status || '').trim();
    if (!['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Select Present or Absent.' });
    }
    const subject = String(req.body?.subject || '').trim();
    if (subject.length > 120) {
      return res.status(400).json({ success: false, message: 'Class or subject must be 120 characters or fewer.' });
    }

    const record = {
      id: `ATT-${Date.now()}-${randomBytes(3).toString('hex').toUpperCase()}`,
      date,
      status,
      subject,
      recordedBy: req.user?.name || 'Administrator',
      createdAt: new Date().toISOString()
    };
    const attendanceRecords = [...getAttendanceRecords(student), record];
    const updatedStudent = await dbAdapter.update('students', student.id, { attendanceRecords });

    res.status(201).json({
      success: true,
      message: 'Attendance record added.',
      data: {
        record,
        attendance: updatedStudent.attendance ?? student.attendance ?? null,
        attendanceRecords: getAttendanceRecords(updatedStudent)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Could not add attendance record.' });
  }
});

/**
 * POST /api/students/register
 */
router.post('/register', async (req, res) => {
  try {
    const body = req.body || {};
    const password = body.password;
    if (typeof body.email !== 'string' || !body.email.trim() || typeof password !== 'string' || password.length < 12 || password.length > 1024) {
      return res.status(400).json({ success: false, message: 'A valid email address and password of at least 12 characters are required.' });
    }

    const enrollment = body.enrollmentNumber || body.registrationNo || `ITH-2026-STU${Math.floor(1000 + Math.random() * 9000)}`;
    const name = body.name || body.fullName || body.candidateName || 'Student';
    const email = (body.email || '').toLowerCase().trim();
    const existingUser = await dbAdapter.findOne('users', { email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const now = new Date();
    let date = body.date;
    let time = body.time;
    if (!date) {
      try {
        date = now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' });
      } catch (_) {
        date = now.toLocaleDateString('en-GB');
      }
    }
    if (!time) {
      try {
        time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
      } catch (_) {
        time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      }
    }

    const regNo = body.registrationNo || body.registrationNumber || enrollment;
    const studentRecord = {
      id: enrollment,
      enrollmentNumber: enrollment,
      registrationNo: regNo,
      name,
      fullName: name,
      email,
      phone: body.phone || body.mobile || '+91 9795771806',
      mobile: body.mobile || body.phone || '+91 9795771806',
      course: body.course || 'MERN Stack Developer',
      academicStatus: 'PENDING_REVIEW',
      status: 'PENDING_REVIEW',
      date,
      time,
      createdAt: body.createdAt || now.toISOString()
    };

    await dbAdapter.create('students', studentRecord);

    // Automatically create Admission record with timing in admissions collection
    const admissionRecord = {
      id: regNo,
      registrationNo: regNo,
      registrationNumber: regNo,
      candidateName: name,
      fullName: name,
      fatherName: body.fatherName || 'Not Specified',
      motherName: body.motherName || 'Not Specified',
      email,
      phone: body.phone || body.mobile || '+91 9795771806',
      mobile: body.mobile || body.phone || '+91 9795771806',
      course: body.course || 'NIELIT O/A Level Diploma',
      track: body.track || body.course || 'NIELIT O/A Level Diploma',
      district: body.district || 'Prayagraj',
      address: body.address || 'Holagarh, Prayagraj',
      qualification: body.qualification || '',
      gender: body.gender || 'Male',
      dob: body.dob || '2004-01-01',
      status: 'Pending Verification',
      feeStatus: body.feeStatus || 'Verified & Paid',
      amountPaid: body.amountPaid || '₹5,000',
      utrNo: body.utrNo || '',
      paymentMode: body.paymentMode || 'Online UPI',
      date,
      time,
      userId: body.userId || enrollment,
      enrollmentNumber: enrollment,
      admissionConfirmed: false,
      createdAt: body.createdAt || now.toISOString()
    };

    await dbAdapter.create('admissions', admissionRecord);
    await dbAdapter.create('users', {
      id: email,
      userId: email,
      name,
      email,
      password,
      role: 'student',
      registrationNo: regNo,
      course: studentRecord.course,
      verified: false,
      status: 'PENDING_REVIEW'
    });

    const safeUser = {
      id: email,
      userId: email,
      name,
      email,
      role: 'student',
      registrationNo: regNo,
      course: studentRecord.course,
      verified: false,
      status: 'PENDING_REVIEW'
    };

    res.status(201).json({
      success: true,
      message: 'Registration submitted for review. Sign in after your account is approved.',
      data: { user: safeUser, admission: admissionRecord }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/students/profile
 */
router.put('/profile', verifyToken, async (req, res) => {
  try {
    const body = req.body || {};
    const selfUpdate = !isAdmin(req.user) || (
      typeof body.email === 'string' &&
      body.email.toLowerCase().trim() === String(req.user?.email || '').toLowerCase() &&
      !body.id &&
      !body.registrationNo &&
      !body.userId
    );
    const targetId = isAdmin(req.user)
      ? body.id || body.registrationNo || body.email || body.userId
      : req.user?.email;
    if (!targetId) {
      return res.status(400).json({ success: false, message: 'Student ID, Registration Number, or Email required' });
    }
    if (!isAdmin(req.user) && (
      typeof body.email !== 'string' ||
      body.email.toLowerCase().trim() !== String(req.user.email || '').toLowerCase()
    )) {
      return res.status(403).json({ success: false, message: 'You may only update your own student profile.' });
    }

    const profileFields = {};
    for (const field of [
      'name', 'fullName', 'candidateName', 'phone', 'mobile', 'address', 'district', 'state',
      'gender', 'dob', 'guardianName', 'guardianPhone', 'bio'
    ]) {
      if (body[field] !== undefined) profileFields[field] = body[field];
    }

    const allStudents = await dbAdapter.find('students');
    const student = allStudents.find(s => 
      s.id === targetId || 
      s.registrationNo === targetId || 
      (s.email && s.email.toLowerCase() === String(targetId).toLowerCase())
    );

    let updated = null;
    if (student) {
      updated = await dbAdapter.update('students', student.id, profileFields);
    } else if (isAdmin(req.user) && !selfUpdate) {
      updated = await dbAdapter.create('students', { ...profileFields, id: targetId });
    }

    const allAdmissions = await dbAdapter.find('admissions');
    const admission = allAdmissions.find(a => 
      a.id === targetId || 
      a.registrationNo === targetId || 
      (a.email && a.email.toLowerCase() === String(targetId).toLowerCase())
    );
    if (admission) {
      await dbAdapter.update('admissions', admission.id, {
        candidateName: profileFields.candidateName || profileFields.fullName || profileFields.name || admission.candidateName,
        fullName: profileFields.fullName || profileFields.candidateName || profileFields.name || admission.fullName,
        phone: profileFields.phone || profileFields.mobile || admission.phone,
        mobile: profileFields.mobile || profileFields.phone || admission.mobile,
        address: profileFields.address !== undefined ? profileFields.address : admission.address,
        district: profileFields.district !== undefined ? profileFields.district : admission.district,
        gender: profileFields.gender !== undefined ? profileFields.gender : admission.gender,
        dob: profileFields.dob !== undefined ? profileFields.dob : admission.dob,
        fatherName: profileFields.guardianName !== undefined ? profileFields.guardianName : admission.fatherName
      });
    }

    const accountUpdated = selfUpdate
      ? await dbAdapter.update('users', req.user.email, profileFields)
      : null;

    res.json({
      success: true,
      data: sanitizeRecord(updated || accountUpdated),
      message: 'Profile updated successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PATCH /api/students/:id/status
 */
router.patch('/:id/status', verifyToken, requireAdmin, async (req, res) => {
  try {
    if (typeof req.body?.active !== 'boolean') {
      return res.status(400).json({ success: false, message: 'A boolean active value is required.' });
    }

    const targetId = String(req.params.id || '').trim().toLowerCase();
    const matchesId = record => [
      record.id,
      record.userId,
      record.registrationNo,
      record.registrationNumber,
      record.enrollmentNumber,
      record.email
    ].some(value => String(value || '').trim().toLowerCase() === targetId);

    const [allStudents, allAdmissions, allUsers] = await Promise.all([
      dbAdapter.find('students'),
      dbAdapter.find('admissions'),
      dbAdapter.find('users')
    ]);
    const student = allStudents.find(matchesId);
    const admission = allAdmissions.find(matchesId) ||
      allAdmissions.find(record => record.email && record.email.toLowerCase() === student?.email?.toLowerCase());
    const user = allUsers.find(record =>
      (student?.email && record.email?.toLowerCase() === student.email.toLowerCase()) ||
      (admission?.email && record.email?.toLowerCase() === admission.email.toLowerCase()) ||
      (String(record.role || '').toLowerCase() === 'student' && matchesId(record))
    );

    if (!student && !admission && !user) {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }
    if (user && String(user.role || '').toLowerCase() !== 'student') {
      return res.status(404).json({ success: false, message: 'Student record not found.' });
    }

    const approvedStatuses = ['active', 'confirmed', 'approved', 'enrolled'];
    const hasApproval = admission?.admissionConfirmed === true ||
      student?.admissionConfirmed === true ||
      user?.verified === true ||
      approvedStatuses.includes(String(admission?.status || student?.status || '').toLowerCase());
    if (req.body.active && !hasApproval) {
      return res.status(409).json({
        success: false,
        message: 'Approve this student’s registration before activating their account.'
      });
    }

    const status = req.body.active ? 'ACTIVE' : 'INACTIVE';
    const updatedStudent = student
      ? await dbAdapter.update('students', student.id, {
        status,
        academicStatus: status,
        active: req.body.active
      })
      : null;

    if (admission) {
      await dbAdapter.update('admissions', admission.id, { accountStatus: status });
    }
    if (user) {
      await dbAdapter.update('users', user.id, {
        status,
        active: req.body.active,
        ...(req.body.active ? { verified: true } : {})
      });
    }

    res.json({
      success: true,
      message: `Student account ${req.body.active ? 'activated' : 'deactivated'}.`,
      data: sanitizeRecord(updatedStudent || student || admission || user),
      active: req.body.active
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Could not update student account status.' });
  }
});

/**
 * PUT /api/students/:id
 */
router.put('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const body = { ...(req.body || {}) };
    delete body.password;
    let updated = null;

    // Check students first
    let student = await dbAdapter.findById('students', id);
    if (!student) {
      const allStudents = await dbAdapter.find('students');
      student = allStudents.find(s => s.id === id || s.registrationNo === id || (s.email && s.email.toLowerCase() === String(id).toLowerCase()));
    }

    if (student) {
      updated = await dbAdapter.update('students', student.id, body);
    }

    // Also check and update admissions
    let admission = await dbAdapter.findById('admissions', id);
    if (!admission) {
      const allAdmissions = await dbAdapter.find('admissions');
      admission = allAdmissions.find(a => a.id === id || a.registrationNo === id || (a.email && a.email.toLowerCase() === String(id).toLowerCase()));
    }

    if (admission) {
      const admissionUpdated = await dbAdapter.update('admissions', admission.id, body);
      if (!updated) updated = admissionUpdated;
    }

    const email = student?.email || admission?.email;
    if (email) {
      const account = await dbAdapter.findOne('users', { email: email.toLowerCase() });
      if (account) {
        const accountFields = [
          'name', 'phone', 'mobile', 'course', 'address', 'district', 'state',
          'gender', 'dob', 'guardianName', 'guardianPhone', 'qualification', 'bio'
        ];
        const accountUpdates = Object.fromEntries(
          accountFields
            .filter(field => body[field] !== undefined)
            .map(field => [field, body[field]])
        );
        if (Object.keys(accountUpdates).length) {
          await dbAdapter.update('users', account.id, accountUpdates);
        }
      }
    }

    if (!updated) {
      updated = await dbAdapter.update('students', id, body);
    }

    res.json({ success: true, data: sanitizeRecord(updated), message: 'Student profile & dashboard controls updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/students/:id
 */
router.delete('/:id', verifyToken, requireAdmin, async (req, res) => {
  try {
    await dbAdapter.delete('students', req.params.id);
    res.json({ success: true, message: `Student ${req.params.id} deleted.` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/students/login
 */
router.post('/login', loginRateLimit, async (req, res) => {
  try {
    const identifier = req.body?.email || req.body?.userId || req.body?.username || req.body?.identifier || req.body?.loginId;
    const password = req.body?.password;
    if (typeof identifier !== 'string' || !identifier.trim() || typeof password !== 'string' || !password || password.length > 1024) {
      return res.status(400).json({ success: false, message: 'User ID or email and password are required.' });
    }
    const norm = String(identifier).toLowerCase().trim();
    const idVariants = [norm];
    if (norm.includes('anup')) idVariants.push(norm.replace(/anup/g, 'anoop'));
    if (norm.includes('anoop')) idVariants.push(norm.replace(/anoop/g, 'anup'));

    const inputPass = (password || '').trim();

    // 1. Check students collection
    const students = await dbAdapter.find('students');
    let student = students.find(s => 
      (s.userId && idVariants.includes(s.userId.toLowerCase())) ||
      (s.email && idVariants.includes(s.email.toLowerCase())) || 
      (s.registrationNo && idVariants.includes(s.registrationNo.toLowerCase())) ||
      (s.enrollmentNumber && idVariants.includes(s.enrollmentNumber.toLowerCase())) ||
      (s.id && idVariants.includes(s.id.toLowerCase()))
    );

    // 2. Check admissions collection
    const admissions = await dbAdapter.find('admissions');
    let adm = admissions.find(a => 
      (a.userId && idVariants.includes(a.userId.toLowerCase())) ||
      (a.email && idVariants.includes(a.email.toLowerCase())) || 
      (a.registrationNo && idVariants.includes(a.registrationNo.toLowerCase())) ||
      (a.registrationNumber && idVariants.includes(a.registrationNumber.toLowerCase())) ||
      (a.id && idVariants.includes(a.id.toLowerCase()))
    );

    // 3. Check users collection
    const users = await dbAdapter.find('users');
    let user = users.find(u => 
      (u.userId && idVariants.includes(u.userId.toLowerCase())) ||
      (u.email && idVariants.includes(u.email.toLowerCase())) || 
      (u.registrationNo && idVariants.includes(u.registrationNo.toLowerCase())) ||
      (u.id && idVariants.includes(u.id.toLowerCase()))
    );

    if (!student && !adm && !user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const accountStatuses = [student?.status, user?.status, adm?.accountStatus]
      .map(status => String(status || '').toLowerCase());
    if (
      student?.active === false ||
      user?.active === false ||
      accountStatuses.some(status => ['inactive', 'deactivated'].includes(status))
    ) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Contact an administrator for assistance.'
      });
    }

    // Check admission confirmation status
    const isAdmissionPending = adm && (adm.status === 'Pending Verification' || adm.status === 'Pending Confirmation') && !adm.admissionConfirmed;
    if (isAdmissionPending && !student?.admissionConfirmed && (!user || !user.verified)) {
      return res.status(403).json({
        success: false,
        pending: true,
        message: 'Your admission registration is currently pending review by SuperAdmin. Once confirmed, your generated User ID and Password will be activated for login.'
      });
    }

    const expectedPass = typeof user?.password === 'string' ? user.password : '';
    const isMatch = /^\$2[aby]\$\d{2}\$/.test(expectedPass) && await bcrypt.compare(inputPass, expectedPass);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const resolvedUser = {
      id: student?.userId || adm?.userId || student?.id || adm?.id || user?.id || `STU-${Date.now()}`,
      userId: student?.userId || adm?.userId || user?.userId || student?.enrollmentNumber || adm?.registrationNo || '',
      enrollmentNumber: student?.enrollmentNumber || adm?.enrollmentNumber || student?.userId || adm?.registrationNo || '',
      name: student?.name || student?.fullName || adm?.candidateName || user?.name || 'Student',
      fullName: student?.fullName || student?.name || adm?.candidateName || 'Student',
      email: student?.email || adm?.email || user?.email || norm,
      registrationNo: student?.registrationNo || adm?.registrationNo || user?.registrationNo || '',
      course: student?.course || adm?.course || 'Software Engineering',
      role: 'student',
      status: 'ACTIVE'
    };
    const token = generateToken(resolvedUser);
    res.json({
      success: true,
      message: 'Student login successful',
      token,
      data: { token, user: resolvedUser, student: resolvedUser },
      user: resolvedUser,
      student: resolvedUser
    });
  } catch (error) {
    if (error.code === 'JWT_SECRET_CONFIGURATION') {
      console.error('[Security] JWT configuration error:', error.message);
      return res.status(503).json({
        success: false,
        message: 'Authentication is temporarily unavailable. Please contact the administrator.'
      });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/students/:id/reset-password
 * SuperAdmin can reset student credentials
 */
router.post('/:id/reset-password', verifyToken, requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id || '').trim();
    const {
      newPassword,
      email: bodyEmail,
      registrationNo: bodyRegNo,
      regNo: bodyRegNo2,
      enrollmentNumber: bodyEnrollment,
      userId: bodyUserId,
      candidateName: bodyCandidateName,
      name: bodyName,
      fullName: bodyFullName,
      phone: bodyPhone,
      mobile: bodyMobile,
      course: bodyCourse
    } = req.body || {};

    if (typeof newPassword !== 'string' || newPassword.length < 12 || newPassword.length > 1024) {
      return res.status(400).json({ success: false, message: 'Password must be at least 12 characters.' });
    }

    const targetReg = (bodyRegNo || bodyRegNo2 || bodyEnrollment || '').trim();
    const targetEmail = (bodyEmail || (targetId.includes('@') ? targetId : '')).trim().toLowerCase();
    const targetUserId = (bodyUserId || '').trim();

    const [allAdmissions, allStudents, allUsers] = await Promise.all([
      dbAdapter.find('admissions').catch(() => []),
      dbAdapter.find('students').catch(() => []),
      dbAdapter.find('users').catch(() => [])
    ]);

    // Matching helper prioritizing exact identifiers (regNo, userId, email, id)
    const matchesRecord = (rec) => {
      if (!rec || typeof rec !== 'object') return false;
      const recId = String(rec.id || rec._id || '').trim();
      const recUserId = String(rec.userId || '').trim();
      const recReg = String(rec.registrationNo || rec.registrationNumber || rec.enrollmentNumber || '').trim();
      const recEmail = String(rec.email || '').trim().toLowerCase();

      // Priority 1: Exact registration / student number
      if (targetReg && (recReg.toLowerCase() === targetReg.toLowerCase() || recUserId.toLowerCase() === targetReg.toLowerCase() || recId.toLowerCase() === targetReg.toLowerCase())) {
        return true;
      }
      // Priority 2: Exact User ID
      if (targetUserId && (recUserId.toLowerCase() === targetUserId.toLowerCase() || recReg.toLowerCase() === targetUserId.toLowerCase() || recId.toLowerCase() === targetUserId.toLowerCase())) {
        return true;
      }
      // Priority 3: Exact candidate email
      if (targetEmail && recEmail && recEmail === targetEmail) {
        return true;
      }
      // Priority 4: Target ID from URL
      if (targetId) {
        const cleanTarget = targetId.toLowerCase();
        if (recId.toLowerCase() === cleanTarget || recUserId.toLowerCase() === cleanTarget || recReg.toLowerCase() === cleanTarget) {
          return true;
        }
        if (recEmail && recEmail === cleanTarget) {
          return true;
        }
      }
      return false;
    };

    let adm = allAdmissions.find(matchesRecord);
    let stu = allStudents.find(matchesRecord);
    let user = allUsers.find(matchesRecord);

    // If not found in in-memory array, try targeted DB queries
    if (!user && (targetEmail || targetReg || targetUserId || targetId)) {
      const orClauses = [];
      if (targetEmail) orClauses.push({ email: targetEmail });
      if (targetReg) orClauses.push({ registrationNo: targetReg }, { userId: targetReg });
      if (targetUserId) orClauses.push({ userId: targetUserId }, { registrationNo: targetUserId });
      if (targetId) orClauses.push({ id: targetId }, { userId: targetId }, { registrationNo: targetId });
      if (orClauses.length > 0) {
        user = await dbAdapter.findOne('users', { $or: orClauses }).catch(() => null);
      }
    }

    if (!adm && (targetEmail || targetReg || targetUserId || targetId)) {
      const orClauses = [];
      if (targetEmail) orClauses.push({ email: targetEmail });
      if (targetReg) orClauses.push({ registrationNo: targetReg });
      if (targetUserId) orClauses.push({ userId: targetUserId });
      if (targetId) orClauses.push({ registrationNo: targetId }, { id: targetId }, { userId: targetId });
      if (orClauses.length > 0) {
        adm = await dbAdapter.findOne('admissions', { $or: orClauses }).catch(() => null);
      }
    }

    if (!stu && (targetEmail || targetReg || targetUserId || targetId)) {
      const orClauses = [];
      if (targetEmail) orClauses.push({ email: targetEmail });
      if (targetReg) orClauses.push({ registrationNo: targetReg }, { enrollmentNumber: targetReg });
      if (targetUserId) orClauses.push({ userId: targetUserId }, { enrollmentNumber: targetUserId });
      if (targetId) orClauses.push({ registrationNo: targetId }, { enrollmentNumber: targetId }, { id: targetId });
      if (orClauses.length > 0) {
        stu = await dbAdapter.findOne('students', { $or: orClauses }).catch(() => null);
      }
    }

    if (!user && !adm && !stu) {
      return res.status(404).json({ success: false, message: 'Student account not found.' });
    }

    // Only reject if targeting a standalone superadmin account with no associated admission/student profile
    if (user && String(user.role || '').toLowerCase() === 'superadmin' && !adm && !stu && user.email !== targetEmail) {
      return res.status(403).json({
        success: false,
        message: 'Administrator passwords cannot be reset via the student password reset endpoint.'
      });
    }

    const resolvedEmail = (
      user?.email ||
      targetEmail ||
      adm?.email ||
      stu?.email ||
      `${(targetReg || adm?.registrationNo || stu?.registrationNo || targetId).toLowerCase()}@ithunt.com`
    ).toLowerCase().trim();

    const resolvedRegNo = (
      user?.registrationNo ||
      targetReg ||
      adm?.registrationNo ||
      stu?.registrationNo ||
      stu?.enrollmentNumber ||
      (targetId.startsWith('ITH-') ? targetId : '')
    ).trim();

    const resolvedUserId = (
      user?.userId ||
      targetUserId ||
      adm?.userId ||
      stu?.userId ||
      resolvedRegNo ||
      targetId
    ).trim();

    const resolvedName = (
      user?.name ||
      bodyCandidateName ||
      bodyName ||
      bodyFullName ||
      adm?.candidateName ||
      adm?.fullName ||
      stu?.name ||
      stu?.fullName ||
      'Student'
    ).trim();

    const resolvedCourse = (
      user?.course ||
      bodyCourse ||
      adm?.course ||
      stu?.course ||
      'Software Engineering'
    ).trim();

    const resolvedPhone = (
      user?.phone ||
      bodyPhone ||
      bodyMobile ||
      adm?.phone ||
      adm?.mobile ||
      stu?.phone ||
      stu?.mobile ||
      ''
    ).trim();

    if (!user) {
      const newUserDoc = {
        id: resolvedEmail || resolvedUserId,
        userId: resolvedUserId,
        name: resolvedName,
        email: resolvedEmail,
        role: 'student',
        registrationNo: resolvedRegNo,
        course: resolvedCourse,
        phone: resolvedPhone,
        password: newPassword,
        verified: true,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        confirmedAt: new Date().toISOString()
      };
      user = await dbAdapter.create('users', newUserDoc);
    } else {
      const userUpdates = {
        password: newPassword,
        status: 'ACTIVE',
        verified: true,
        role: user.role || 'student',
        updatedAt: new Date().toISOString()
      };
      if (resolvedRegNo && !user.registrationNo) userUpdates.registrationNo = resolvedRegNo;
      if (resolvedUserId && !user.userId) userUpdates.userId = resolvedUserId;
      if (resolvedCourse && !user.course) userUpdates.course = resolvedCourse;
      if (resolvedPhone && !user.phone) userUpdates.phone = resolvedPhone;

      await dbAdapter.update('users', user.id || user._id, userUpdates);
    }

    const nowIso = new Date().toISOString();
    if (adm) {
      try {
        await dbAdapter.update('admissions', adm.id || adm._id || adm.registrationNo, {
          admissionConfirmed: true,
          status: 'Confirmed',
          plainPassword: newPassword,
          updatedAt: nowIso
        });
      } catch (syncErr) {
        console.warn('[Students] Could not sync admission password:', syncErr.message);
      }
    }

    if (stu) {
      try {
        await dbAdapter.update('students', stu.id || stu._id || stu.registrationNo, {
          admissionConfirmed: true,
          status: 'ACTIVE',
          academicStatus: 'ACTIVE',
          plainPassword: newPassword,
          updatedAt: nowIso
        });
      } catch (syncErr) {
        console.warn('[Students] Could not sync student status:', syncErr.message);
      }
    }

    res.json({
      success: true,
      message: 'Student password reset successfully by SuperAdmin',
      data: {
        userId: user?.userId || resolvedUserId || resolvedEmail,
        email: user?.email || resolvedEmail,
        registrationNo: resolvedRegNo
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/students/change-password
 */
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body || {};
    if (
      typeof email !== 'string' ||
      typeof oldPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !oldPassword ||
      newPassword.length < 12 ||
      newPassword.length > 1024
    ) {
      return res.status(400).json({ success: false, message: 'Current password and a new password of at least 12 characters are required.' });
    }
    const norm = email.toLowerCase().trim();
    if (!req.user?.email || req.user.email.toLowerCase() !== norm) {
      return res.status(403).json({ success: false, message: 'You may only change your own account password.' });
    }

    const user = await dbAdapter.findOne('users', { email: norm });
    if (!user || typeof user.password !== 'string' || !/^\$2[aby]\$\d{2}\$/.test(user.password)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }
    if (!await bcrypt.compare(oldPassword, user.password)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    await dbAdapter.update('users', user.id, { password: newPassword });
    res.json({ success: true, message: 'Password updated successfully in MongoDB database (ithunt).' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

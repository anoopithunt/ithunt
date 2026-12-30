import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { dbAdapter } from '../services/dbAdapter.js';
import { User } from '../models/User.js';
import { requireAdmin, verifyToken } from '../middleware/auth.js';
import {
  approveEmployeeTermsPolicy,
  EMPLOYEE_WORKFORCE_POLICY,
  getEmployeeTermsPolicy,
  isEmployeeRole,
  saveEmployeeTermsPolicy,
  summarizeEmployeeWorkforce
} from '../services/employeeWorkforce.js';

const router = Router();

function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isTodayOrEarlier(value) {
  return isIsoDate(value) && value <= new Date().toISOString().slice(0, 10);
}

function quarterKey(value) {
  const [year, month] = value.split('-').map(Number);
  return `${year}-${Math.floor((month - 1) / 3) + 1}`;
}

function trimText(value, maximum = 500) {
  return typeof value === 'string' ? value.trim().slice(0, maximum) : '';
}

function sortedRecords(records, dateField) {
  return [...(Array.isArray(records) ? records : [])]
    .sort((a, b) => String(b[dateField] || '').localeCompare(String(a[dateField] || '')));
}

async function findEmployee(employeeId) {
  const employee = await dbAdapter.findById('users', employeeId);
  return employee && isEmployeeRole(employee.role) ? employee : null;
}

function employeeWorkforceResponse(employee, termsPolicy) {
  return {
    policy: EMPLOYEE_WORKFORCE_POLICY,
    salaryCredits: sortedRecords(employee.salaryCredits, 'creditDate'),
    leaveRecords: sortedRecords(employee.leaveRecords, 'startDate'),
    meritDemeritRecords: sortedRecords(employee.meritDemeritRecords, 'date'),
    summary: summarizeEmployeeWorkforce(employee),
    joiningDate: employee.joiningDate || employee.createdAt || '',
    joiningSalary: employee.joiningSalary || '',
    termsAccepted: Boolean(
      termsPolicy.approvedAt &&
      employee.employmentTermsVersion === termsPolicy.version &&
      employee.employmentTermsAcceptedAt
    ),
    termsVersion: employee.employmentTermsVersion || '',
    termsAcceptedAt: employee.employmentTermsAcceptedAt || '',
    currentTermsVersion: termsPolicy.version
  };
}

async function appendEmployeeRecord(req, res, field, record) {
  const employee = await findEmployee(req.params.employeeId);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee account not found.' });
  }

  const updated = await User.findOneAndUpdate(
    { _id: employee._id },
    { $push: { [field]: record } },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Employee account not found.' });
  }
  return res.json({
    success: true,
    message: 'Employee record saved.',
    data: employeeWorkforceResponse(updated, await getEmployeeTermsPolicy())
  });
}

router.get('/terms', verifyToken, requireAdmin, async (_req, res) => {
  try {
    const policy = await getEmployeeTermsPolicy();
    return res.json({ success: true, data: policy });
  } catch (error) {
    console.error('[Employee Workforce] Could not load terms:', error.message);
    return res.status(500).json({ success: false, message: 'Could not load employee terms.' });
  }
});

router.put('/terms', verifyToken, requireAdmin, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (text.length < 100 || text.length > 20000) {
    return res.status(400).json({
      success: false,
      message: 'Employment terms must contain 100 to 20,000 characters.'
    });
  }

  try {
    const policy = await saveEmployeeTermsPolicy(text);
    return res.json({
      success: true,
      message: 'Terms saved as a new draft version. Review and approve it before employees can acknowledge it.',
      data: policy
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not save terms:', error.message);
    return res.status(500).json({ success: false, message: 'Could not save employee terms.' });
  }
});

router.post('/terms/approve', verifyToken, requireAdmin, async (req, res) => {
  try {
    const policy = await approveEmployeeTermsPolicy(req.user.id || req.user.email);
    return res.json({
      success: true,
      message: 'This terms version is approved and ready for employee acknowledgement.',
      data: policy
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not approve terms:', error.message);
    return res.status(500).json({ success: false, message: 'Could not approve employee terms.' });
  }
});

router.get('/me', verifyToken, async (req, res) => {
  if (!isEmployeeRole(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Employee access is required.' });
  }

  try {
    const employee = await dbAdapter.findById('users', req.user.id || req.user.email);
    if (!employee || !isEmployeeRole(employee.role)) {
      return res.status(404).json({ success: false, message: 'Employee account not found.' });
    }

    const termsPolicy = await getEmployeeTermsPolicy();
    const termsAccepted = Boolean(
      termsPolicy.approvedAt &&
      employee.employmentTermsVersion === termsPolicy.version &&
      employee.employmentTermsAcceptedAt
    );
    return res.json({
      success: true,
      data: {
        policy: EMPLOYEE_WORKFORCE_POLICY,
        terms: {
          text: termsPolicy.text,
          version: termsPolicy.version,
          approved: Boolean(termsPolicy.approvedAt)
        },
        termsAccepted,
        termsAcceptedAt: termsAccepted ? employee.employmentTermsAcceptedAt : '',
        workforce: termsAccepted ? employeeWorkforceResponse(employee, termsPolicy) : null
      }
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not load employee portal:', error.message);
    return res.status(500).json({ success: false, message: 'Could not load employee records.' });
  }
});

router.post('/me/terms-acceptance', verifyToken, async (req, res) => {
  if (!isEmployeeRole(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Employee access is required.' });
  }
  if (req.body?.acknowledged !== true || typeof req.body?.version !== 'string') {
    return res.status(400).json({ success: false, message: 'Read and acknowledge the current terms to continue.' });
  }

  try {
    const termsPolicy = await getEmployeeTermsPolicy();
    if (!termsPolicy.approvedAt) {
      return res.status(409).json({ success: false, message: 'The company terms are awaiting HR approval.' });
    }
    if (req.body.version !== termsPolicy.version) {
      return res.status(409).json({ success: false, message: 'The terms have changed. Review the current version and try again.' });
    }

    const employee = await dbAdapter.findById('users', req.user.id || req.user.email);
    if (!employee || !isEmployeeRole(employee.role)) {
      return res.status(404).json({ success: false, message: 'Employee account not found.' });
    }
    const acceptedAt = new Date().toISOString();
    await dbAdapter.update('users', employee.id || employee._id, {
      employmentTermsVersion: termsPolicy.version,
      employmentTermsAcceptedAt: acceptedAt
    });
    return res.json({ success: true, message: 'Employment terms acknowledged.', data: { acceptedAt } });
  } catch (error) {
    console.error('[Employee Workforce] Could not record terms acknowledgement:', error.message);
    return res.status(500).json({ success: false, message: 'Could not record terms acknowledgement.' });
  }
});

router.get('/:employeeId', verifyToken, requireAdmin, async (req, res) => {
  try {
    const employee = await findEmployee(req.params.employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee account not found.' });
    }
    const termsPolicy = await getEmployeeTermsPolicy();
    return res.json({ success: true, data: employeeWorkforceResponse(employee, termsPolicy) });
  } catch (error) {
    console.error('[Employee Workforce] Could not load employee records:', error.message);
    return res.status(500).json({ success: false, message: 'Could not load employee records.' });
  }
});

router.post('/:employeeId/salary-credits', verifyToken, requireAdmin, async (req, res) => {
  const { period, creditDate } = req.body || {};
  const amount = Number(req.body?.amount);
  if (
    typeof period !== 'string' ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(period) ||
    !isTodayOrEarlier(creditDate) ||
    creditDate.slice(0, 7) !== period ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 100000000
  ) {
    return res.status(400).json({ success: false, message: 'Enter a valid credit month, a date no later than today, and a positive salary amount.' });
  }

  try {
    return await appendEmployeeRecord(req, res, 'salaryCredits', {
      id: randomUUID(),
      period,
      creditDate,
      amount: Math.round(amount * 100) / 100,
      note: trimText(req.body?.note),
      recordedBy: String(req.user.id || req.user.email || ''),
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not record salary credit:', error.message);
    return res.status(500).json({ success: false, message: 'Could not record salary credit.' });
  }
});

router.post('/:employeeId/leave-records', verifyToken, requireAdmin, async (req, res) => {
  const allowedTypes = new Set(['earned', 'casual', 'sick', 'unpaid', 'other']);
  const allowedStatuses = new Set(['pending', 'approved']);
  const type = typeof req.body?.type === 'string' ? req.body.type : '';
  const status = typeof req.body?.status === 'string' ? req.body.status : '';
  const days = Number(req.body?.days);
  if (
    !allowedTypes.has(type) ||
    !allowedStatuses.has(status) ||
    !isIsoDate(req.body?.startDate) ||
    !Number.isFinite(days) ||
    days <= 0 ||
    days > 365 ||
    Math.round(days * 4) !== days * 4
  ) {
    return res.status(400).json({ success: false, message: 'Enter a valid leave type, date, status, and leave duration in quarter-day increments.' });
  }

  try {
    const employee = await findEmployee(req.params.employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee account not found.' });
    }
    if (type === 'earned' && status === 'approved') {
      const available = summarizeEmployeeWorkforce(employee).earnedLeaveAvailable;
      if (days > available) {
        return res.status(400).json({
          success: false,
          message: `Only ${available} earned-leave day(s) are currently available.`
        });
      }
    }

    return await appendEmployeeRecord(req, res, 'leaveRecords', {
      id: randomUUID(),
      type,
      startDate: req.body.startDate,
      days,
      status,
      note: trimText(req.body?.note),
      recordedBy: String(req.user.id || req.user.email || ''),
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not record leave:', error.message);
    return res.status(500).json({ success: false, message: 'Could not record leave.' });
  }
});

router.post('/:employeeId/point-records', verifyToken, requireAdmin, async (req, res) => {
  const type = typeof req.body?.type === 'string' ? req.body.type : '';
  const category = trimText(req.body?.category, 120);
  const note = trimText(req.body?.note);
  const points = Number(req.body?.points);
  if (
    !['merit', 'demerit'].includes(type) ||
    !category ||
    !note ||
    !isTodayOrEarlier(req.body?.date) ||
    !Number.isFinite(points) ||
    points <= 0 ||
    points > 25 ||
    Math.round(points * 100) !== points * 100
  ) {
    return res.status(400).json({ success: false, message: 'Enter a valid point type, category, date no later than today, reason, and value up to 25 with at most two decimal places.' });
  }

  try {
    if (type === 'merit') {
      const rubric = EMPLOYEE_WORKFORCE_POLICY.meritRubric.find(item => item.category === category);
      if (!rubric) {
        return res.status(400).json({ success: false, message: 'Choose a category from the approved merit formula.' });
      }

      const employee = await findEmployee(req.params.employeeId);
      if (!employee) {
        return res.status(404).json({ success: false, message: 'Employee account not found.' });
      }
      const recordedThisQuarter = (Array.isArray(employee.meritDemeritRecords) ? employee.meritDemeritRecords : [])
        .filter(record =>
          record.type === 'merit' &&
          record.category === category &&
          quarterKey(String(record.date || '')) === quarterKey(req.body.date)
        )
        .reduce((total, record) => total + Number(record.points || 0), 0);
      if (recordedThisQuarter + points > rubric.maximum) {
        const remaining = Math.max(0, rubric.maximum - recordedThisQuarter);
        return res.status(400).json({
          success: false,
          message: `This category has ${remaining} merit point(s) remaining for the quarter.`
        });
      }
    }

    return await appendEmployeeRecord(req, res, 'meritDemeritRecords', {
      id: randomUUID(),
      type,
      category,
      points: Math.round(points * 100) / 100,
      date: req.body.date,
      note,
      recordedBy: String(req.user.id || req.user.email || ''),
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Employee Workforce] Could not record merit/demerit points:', error.message);
    return res.status(500).json({ success: false, message: 'Could not record merit/demerit points.' });
  }
});

export default router;

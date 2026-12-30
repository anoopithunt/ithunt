import { SystemSetting } from '../models/SystemSetting.js';

export const EMPLOYEE_TERMS_SETTING_KEY = 'employee-employment-terms';

export const DEFAULT_EMPLOYEE_TERMS = `IT HUNT EMPLOYMENT TERMS — DRAFT FOR COMPANY REVIEW

1. Role and responsibilities
The employee's role, designation, reporting arrangements, and start date are those stated in their offer or appointment letter. Work responsibilities may be reasonably assigned by the company and discussed with the employee.

2. Compensation
Salary and any stated benefits are those recorded in the employee's written offer or appointment letter. Salary-credit records in the employee portal are records of amounts entered by HR; the portal does not initiate payments.

3. Attendance and leave
The draft earned-leave policy is 12 days per year, accrued at 1 day per active month from the joining month. Leave should be requested and recorded through the company process. Other leave categories and approval remain subject to the applicable company policy.

4. Conduct and workplace
Employees are expected to act professionally, treat colleagues and clients respectfully, follow reasonable workplace and safety instructions, and raise concerns through an appropriate company channel.

5. Confidentiality and information security
Employees must protect non-public company, colleague, and client information; use accounts and systems only for authorized work; and promptly report suspected loss or unauthorized access.

6. Company property
Company equipment, access credentials, and materials are to be used responsibly and returned when requested or when employment ends, subject to the applicable company process.

7. Performance reviews
Merit and demerit points are draft review aids. They do not automatically change salary, guarantee an increment, or determine a promotion. Any employment decision requires a separate documented human review.

8. Applicable policies and questions
These draft terms must be reviewed and approved by IT HUNT before acknowledgement. They are subject to the employee's written offer, approved company policies, and applicable law. Questions or discrepancies should be raised with HR.

Acknowledgement
By acknowledging the approved version, the employee confirms they have read it and had an opportunity to ask HR questions. Acknowledgement does not waive any rights under applicable law.`;

export const EMPLOYEE_WORKFORCE_POLICY = Object.freeze({
  annualEarnedLeaveDays: 12,
  monthlyEarnedLeaveDays: 1,
  meritRubric: Object.freeze([
    Object.freeze({ category: 'Attendance and punctuality', maximum: 5 }),
    Object.freeze({ category: 'Performance and work quality', maximum: 10 }),
    Object.freeze({ category: 'Teamwork and conduct', maximum: 5 }),
    Object.freeze({ category: 'Learning and initiative', maximum: 5 })
  ]),
  demeritGuidance: Object.freeze([
    'Unapproved absence: 5 points per day.',
    'Documented repeated lateness: 1 point per occurrence, up to 5 per quarter.',
    'Confirmed policy breach: 5–10 points after HR review and an opportunity for the employee to respond.'
  ]),
  promotionReviewThreshold: 80,
  incrementReviewThreshold: 60,
  reviewPeriodDays: 365,
  meritMaximumPerQuarter: 25
});

const EMPLOYEE_ROLES = new Set([
  'admin',
  'teacher',
  'faculty',
  'tech-lead',
  'developer',
  'senior-developer',
  'intern',
  'staff',
  'accountant'
]);

function parseDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== 'string' || !value.trim()) return null;
  const dateOnly = value.match(/^(\d{4}-\d{2}-\d{2})/);
  const parsed = new Date(dateOnly ? `${dateOnly[1]}T00:00:00.000Z` : value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function roundDays(value) {
  return Math.round(value * 100) / 100;
}

export function calculateAccruedEarnedLeave(joiningDate, asOf = new Date()) {
  const start = parseDate(joiningDate);
  const end = parseDate(asOf);
  if (!start || !end || start > end) return 0;

  const activeMonths = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    end.getUTCMonth() - start.getUTCMonth() + 1;
  return roundDays(activeMonths * EMPLOYEE_WORKFORCE_POLICY.monthlyEarnedLeaveDays);
}

export function summarizeEmployeeWorkforce(employee, asOf = new Date()) {
  const end = parseDate(asOf) || new Date();
  const year = end.getUTCFullYear();
  const salaryCredits = Array.isArray(employee.salaryCredits) ? employee.salaryCredits : [];
  const leaveRecords = Array.isArray(employee.leaveRecords) ? employee.leaveRecords : [];
  const pointRecords = Array.isArray(employee.meritDemeritRecords) ? employee.meritDemeritRecords : [];
  const approvedLeaves = leaveRecords.filter(record => record.status === 'approved');
  const asOfDate = end.toISOString().slice(0, 10);
  const takenLeaves = approvedLeaves.filter(record => String(record.startDate || '') <= asOfDate);
  const futureEarnedLeave = approvedLeaves.filter(record =>
    record.type === 'earned' && String(record.startDate || '') > asOfDate
  );
  const earnedLeaveAccrued = calculateAccruedEarnedLeave(
    employee.joiningDate || employee.createdAt,
    end
  );
  const earnedLeaveUsed = roundDays(takenLeaves
    .filter(record => record.type === 'earned')
    .reduce((total, record) => total + Number(record.days || 0), 0));
  const earnedLeaveReserved = roundDays(futureEarnedLeave
    .reduce((total, record) => total + Number(record.days || 0), 0));
  const reviewStart = new Date(end.getTime() - EMPLOYEE_WORKFORCE_POLICY.reviewPeriodDays * 86400000);
  const recentPoints = pointRecords.filter(record => {
    const date = parseDate(record.date);
    return date && date >= reviewStart && date <= end;
  });
  const meritPoints = roundDays(recentPoints
    .filter(record => record.type === 'merit')
    .reduce((total, record) => total + Number(record.points || 0), 0));
  const demeritPoints = roundDays(recentPoints
    .filter(record => record.type === 'demerit')
    .reduce((total, record) => total + Number(record.points || 0), 0));
  const netPoints = roundDays(meritPoints - demeritPoints);
  const currentYearSalaryCredits = salaryCredits.filter(record =>
    String(record.creditDate || '').slice(0, 4) === String(year)
  );

  return {
    salaryCreditedThisYear: roundDays(currentYearSalaryCredits
      .reduce((total, record) => total + Number(record.amount || 0), 0)),
    salaryCreditCountThisYear: currentYearSalaryCredits.length,
    approvedLeaveDaysTaken: roundDays(approvedLeaves
      .filter(record => String(record.startDate || '') <= asOfDate)
      .reduce((total, record) => total + Number(record.days || 0), 0)),
    earnedLeaveAccrued,
    earnedLeaveUsed,
    earnedLeaveReserved,
    earnedLeaveAvailable: roundDays(earnedLeaveAccrued - earnedLeaveUsed - earnedLeaveReserved),
    meritPoints,
    demeritPoints,
    netPoints,
    promotionReviewRecommended: netPoints >= EMPLOYEE_WORKFORCE_POLICY.promotionReviewThreshold,
    incrementReviewRecommended: netPoints >= EMPLOYEE_WORKFORCE_POLICY.incrementReviewThreshold
  };
}

export async function getEmployeeTermsPolicy() {
  const setting = await SystemSetting.findOneAndUpdate(
    { key: EMPLOYEE_TERMS_SETTING_KEY },
    {
      $setOnInsert: {
        value: {
          text: DEFAULT_EMPLOYEE_TERMS,
          version: '1',
          approvedAt: '',
          approvedBy: ''
        }
      }
    },
    { new: true, upsert: true }
  ).lean();

  const value = setting?.value || {};
  return {
    text: typeof value.text === 'string' && value.text.trim() ? value.text : DEFAULT_EMPLOYEE_TERMS,
    version: typeof value.version === 'string' && value.version ? value.version : '1',
    approvedAt: typeof value.approvedAt === 'string' ? value.approvedAt : '',
    approvedBy: typeof value.approvedBy === 'string' ? value.approvedBy : ''
  };
}

export async function saveEmployeeTermsPolicy(text) {
  const current = await getEmployeeTermsPolicy();
  const parsedVersion = Number(current.version);
  const nextVersion = String(Number.isSafeInteger(parsedVersion) && parsedVersion > 0 ? parsedVersion + 1 : 2);
  const value = {
    text,
    version: nextVersion,
    approvedAt: '',
    approvedBy: ''
  };
  await SystemSetting.findOneAndUpdate(
    { key: EMPLOYEE_TERMS_SETTING_KEY },
    { $set: { value } },
    { new: true, upsert: true }
  );
  return value;
}

export async function approveEmployeeTermsPolicy(approvedBy) {
  const current = await getEmployeeTermsPolicy();
  const value = {
    ...current,
    approvedAt: new Date().toISOString(),
    approvedBy: String(approvedBy || '')
  };
  await SystemSetting.findOneAndUpdate(
    { key: EMPLOYEE_TERMS_SETTING_KEY },
    { $set: { value } },
    { new: true, upsert: true }
  );
  return value;
}

export function isEmployeeRole(role) {
  return EMPLOYEE_ROLES.has(String(role || '').toLowerCase());
}

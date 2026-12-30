import test from 'node:test';
import assert from 'node:assert/strict';
import { dbAdapter } from '../services/dbAdapter.js';
import { SystemSetting } from '../models/SystemSetting.js';
import {
  calculateAccruedEarnedLeave,
  summarizeEmployeeWorkforce
} from '../services/employeeWorkforce.js';

const routes = (await import('./employee-workforce.routes.js')).default;

function findRoute(path, method) {
  const layer = routes.stack.find(item =>
    item.route?.path === path && item.route.methods[method]
  );
  assert.ok(layer, `Expected ${method.toUpperCase()} ${path} route`);
  return layer.route.stack;
}

function createResponse() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

test('earned leave accrues monthly from the employee joining month', () => {
  assert.equal(
    calculateAccruedEarnedLeave('2026-03-15', new Date('2026-05-01T00:00:00.000Z')),
    3
  );
  assert.equal(
    calculateAccruedEarnedLeave('2027-01-01', new Date('2026-12-30T00:00:00.000Z')),
    0
  );
});

test('workforce summary counts current-year credits and approved leave only', () => {
  const summary = summarizeEmployeeWorkforce({
    joiningDate: '2025-03-01',
    salaryCredits: [
      { amount: 2000, creditDate: '2026-05-20' },
      { amount: 500, creditDate: '2025-12-20' }
    ],
    leaveRecords: [
      { type: 'earned', days: 4, status: 'approved', startDate: '2026-03-01' },
      { type: 'earned', days: 2, status: 'pending', startDate: '2026-05-01' },
      { type: 'sick', days: 1, status: 'approved', startDate: '2026-02-01' }
    ],
    meritDemeritRecords: [
      { type: 'merit', points: 90, date: '2026-08-01' },
      { type: 'demerit', points: 10, date: '2026-09-01' },
      { type: 'merit', points: 100, date: '2024-01-01' }
    ]
  }, new Date('2026-12-30T00:00:00.000Z'));

  assert.equal(summary.salaryCreditedThisYear, 2000);
  assert.equal(summary.approvedLeaveDaysTaken, 5);
  assert.equal(summary.earnedLeaveAccrued, 22);
  assert.equal(summary.earnedLeaveUsed, 4);
  assert.equal(summary.earnedLeaveAvailable, 18);
  assert.equal(summary.meritPoints, 90);
  assert.equal(summary.demeritPoints, 10);
  assert.equal(summary.netPoints, 80);
  assert.equal(summary.promotionReviewRecommended, true);
  assert.equal(summary.incrementReviewRecommended, true);
});

test('approved future leave is reserved but not counted as taken', () => {
  const summary = summarizeEmployeeWorkforce({
    joiningDate: '2026-01-01',
    leaveRecords: [
      { type: 'earned', days: 1, status: 'approved', startDate: '2026-03-15' },
      { type: 'earned', days: 1, status: 'approved', startDate: '2026-05-01' },
      { type: 'sick', days: 2, status: 'approved', startDate: '2026-05-03' }
    ]
  }, new Date('2026-04-15T00:00:00.000Z'));

  assert.equal(summary.approvedLeaveDaysTaken, 1);
  assert.equal(summary.earnedLeaveUsed, 1);
  assert.equal(summary.earnedLeaveReserved, 1);
  assert.equal(summary.earnedLeaveAvailable, 2);
});

test('workforce routes protect HR data and leave employee self-service scoped to verified identity', () => {
  for (const [path, method] of [
    ['/terms', 'get'],
    ['/terms', 'put'],
    ['/terms/approve', 'post'],
    ['/:employeeId', 'get'],
    ['/:employeeId/salary-credits', 'post'],
    ['/:employeeId/leave-records', 'post'],
    ['/:employeeId/point-records', 'post']
  ]) {
    const middleware = findRoute(path, method).map(item => item.name);
    assert.ok(middleware.includes('verifyToken'), `${method.toUpperCase()} ${path} must verify authentication`);
    assert.ok(middleware.includes('requireAdmin'), `${method.toUpperCase()} ${path} must require admin`);
  }

  for (const [path, method] of [['/me', 'get'], ['/me/terms-acceptance', 'post']]) {
    const middleware = findRoute(path, method).map(item => item.name);
    assert.ok(middleware.includes('verifyToken'), `${method.toUpperCase()} ${path} must verify authentication`);
    assert.equal(middleware.includes('requireAdmin'), false);
  }
});

test('merit records cannot exceed the quarterly category rubric', async () => {
  const originalFindById = dbAdapter.findById;
  const today = new Date().toISOString().slice(0, 10);
  dbAdapter.findById = async () => ({
    id: 'employee-test-id',
    role: 'staff',
    meritDemeritRecords: [{
      type: 'merit',
      category: 'Performance and work quality',
      points: 9.5,
      date: today
    }]
  });

  try {
    const response = createResponse();
    await findRoute('/:employeeId/point-records', 'post').at(-1).handle({
      params: { employeeId: 'employee-test-id' },
      user: { id: 'admin-test-id' },
      body: {
        type: 'merit',
        category: 'Performance and work quality',
        points: 0.51,
        date: today,
        note: 'Quarterly performance review'
      }
    }, response);

    assert.equal(response.statusCode, 400);
    assert.match(response.body.message, /remaining for the quarter/);
  } finally {
    dbAdapter.findById = originalFindById;
  }
});

test('terms draft approval and employee acknowledgement are versioned and persisted', async () => {
  const originalFindOneAndUpdate = SystemSetting.findOneAndUpdate;
  const originalFindById = dbAdapter.findById;
  const originalUpdate = dbAdapter.update;
  const employee = {
    id: 'employee-test-id',
    _id: 'employee-test-id',
    role: 'staff',
    joiningDate: '2026-01-01',
    salaryCredits: [],
    leaveRecords: [],
    meritDemeritRecords: []
  };
  let setting;

  SystemSetting.findOneAndUpdate = (_filter, update) => {
    if (!setting && update.$setOnInsert) {
      setting = { key: 'employee-employment-terms', value: update.$setOnInsert.value };
    }
    if (update.$set) setting = { key: 'employee-employment-terms', value: update.$set.value };
    const result = () => structuredClone(setting);
    return {
      lean: async () => result(),
      then: (resolve, reject) => Promise.resolve(result()).then(resolve, reject)
    };
  };
  dbAdapter.findById = async () => employee;
  dbAdapter.update = async (_collection, _id, fields) => Object.assign(employee, fields);

  try {
    const termsText = `Reviewed terms ${'with clear employee expectations and company policies. '.repeat(3)}`;
    const saveResponse = createResponse();
    await findRoute('/terms', 'put').at(-1).handle({
      body: { text: termsText }
    }, saveResponse);
    assert.equal(saveResponse.statusCode, 200);
    assert.equal(saveResponse.body.data.version, '2');
    assert.equal(saveResponse.body.data.approvedAt, '');

    const approveResponse = createResponse();
    await findRoute('/terms/approve', 'post').at(-1).handle({
      user: { id: 'admin-test-id' }
    }, approveResponse);
    assert.equal(approveResponse.statusCode, 200);
    assert.ok(approveResponse.body.data.approvedAt);

    const staleResponse = createResponse();
    await findRoute('/me/terms-acceptance', 'post').at(-1).handle({
      user: { id: 'employee-test-id', role: 'staff' },
      body: { acknowledged: true, version: '1' }
    }, staleResponse);
    assert.equal(staleResponse.statusCode, 409);

    const acceptResponse = createResponse();
    await findRoute('/me/terms-acceptance', 'post').at(-1).handle({
      user: { id: 'employee-test-id', role: 'staff' },
      body: { acknowledged: true, version: '2' }
    }, acceptResponse);
    assert.equal(acceptResponse.statusCode, 200);
    assert.equal(employee.employmentTermsVersion, '2');
    assert.ok(employee.employmentTermsAcceptedAt);

    const portalResponse = createResponse();
    await findRoute('/me', 'get').at(-1).handle({
      user: { id: 'employee-test-id', role: 'staff' }
    }, portalResponse);
    assert.equal(portalResponse.statusCode, 200);
    assert.equal(portalResponse.body.data.termsAccepted, true);
    assert.deepEqual(portalResponse.body.data.workforce.salaryCredits, []);
  } finally {
    SystemSetting.findOneAndUpdate = originalFindOneAndUpdate;
    dbAdapter.findById = originalFindById;
    dbAdapter.update = originalUpdate;
  }
});

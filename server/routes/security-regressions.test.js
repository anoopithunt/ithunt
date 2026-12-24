import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPendingAdmissionRecord } from '../services/admissionSubmission.js';
import { dbAdapter } from '../services/dbAdapter.js';
import { SystemSetting } from '../models/SystemSetting.js';

process.env.JWT_SECRET ||= 'test-only-jwt-secret-with-at-least-32-bytes';

const [admissionsModule, festivalModule, contactModule, studentsModule, authModule] = await Promise.all([
  import('./admissions.routes.js'),
  import('./festival.routes.js'),
  import('./contact.routes.js'),
  import('./students.routes.js'),
  import('./auth.routes.js')
]);

function findRoute(router, path, method) {
  const layer = router.stack.find(item =>
    item.route?.path === path && item.route.methods[method]
  );
  assert.ok(layer, `Expected ${method.toUpperCase()} ${path} route`);
  return layer.route.stack.map(item => item.name);
}

test('public admission data ignores caller-supplied activation and privileged fields', () => {
  const admission = buildPendingAdmissionRecord({
    candidateName: 'Ignored override',
    status: 'Confirmed',
    feeStatus: 'Paid',
    admissionConfirmed: true,
    confirmedBy: 'attacker',
    verified: true,
    role: 'admin',
    userId: 'privileged-id',
    password: 'must-not-be-persisted',
    address: 'Allowed application field',
    course: 'MERN'
  }, {
    registrationNo: 'ITH-TEST-1',
    candidateName: 'Applicant',
    email: 'applicant@example.com',
    phone: '123',
    mobile: '123',
    date: '01/01/2026',
    time: '10:00 AM',
    createdAt: '2026-01-01T10:00:00.000Z'
  });

  assert.equal(admission.status, 'Pending Verification');
  assert.equal(admission.feeStatus, 'Pending Verification');
  assert.equal(admission.admissionConfirmed, false);
  assert.equal(admission.candidateName, 'Applicant');
  assert.equal(admission.course, 'MERN');
  assert.equal(admission.address, 'Allowed application field');
  assert.equal('verified' in admission, false);
  assert.equal('role' in admission, false);
  assert.equal('userId' in admission, false);
  assert.equal('password' in admission, false);
  assert.equal('confirmedBy' in admission, false);
});

test('festival write routes require a verified administrator', () => {
  for (const [path, method] of [
    ['/', 'put'],
    ['/', 'post'],
    ['/presets', 'put'],
    ['/presets', 'post']
  ]) {
    const middleware = findRoute(festivalModule.default, path, method);
    assert.ok(middleware.includes('verifyToken'), `${method.toUpperCase()} ${path} must verify authentication`);
    assert.ok(middleware.includes('requireAdmin'), `${method.toUpperCase()} ${path} must require admin`);
  }
});

test('festival read routes remain public', () => {
  for (const path of ['/', '/presets']) {
    const middleware = findRoute(festivalModule.default, path, 'get');
    assert.equal(middleware.includes('verifyToken'), false);
    assert.equal(middleware.includes('requireAdmin'), false);
  }
});

test('festival wishes report global-off only after the setting is persisted', async () => {
  const layer = festivalModule.default.stack.find(item =>
    item.route?.path === '/' && item.route.methods.put
  );
  const handler = layer.route.stack.at(-1).handle;
  const originalFindOneAndUpdate = SystemSetting.findOneAndUpdate;
  const response = {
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

  SystemSetting.findOneAndUpdate = () => ({
    lean: async () => ({ value: { isActive: false } })
  });

  try {
    await handler({ body: { isActive: false } }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.isActive, false);
  } finally {
    SystemSetting.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('festival wish updates fail when global persistence is unavailable', async () => {
  const layer = festivalModule.default.stack.find(item =>
    item.route?.path === '/' && item.route.methods.put
  );
  const handler = layer.route.stack.at(-1).handle;
  const originalFindOneAndUpdate = SystemSetting.findOneAndUpdate;
  const response = {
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

  SystemSetting.findOneAndUpdate = () => ({
    lean: async () => {
      throw new Error('database unavailable');
    }
  });

  try {
    await handler({ body: { isActive: false } }, response);
    assert.equal(response.statusCode, 503);
    assert.equal(response.body.success, false);
  } finally {
    SystemSetting.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('stale active Diwali settings migrate to the current New Year greeting', async () => {
  const layer = festivalModule.default.stack.find(item =>
    item.route?.path === '/' && item.route.methods.get
  );
  const handler = layer.route.stack.at(-1).handle;
  const originalFindOne = SystemSetting.findOne;
  const originalFindOneAndUpdate = SystemSetting.findOneAndUpdate;
  let savedWish = {
    festivalKey: 'diwali',
    isActive: true,
    updatedAt: '2026-11-27T09:56:25.628Z'
  };
  const response = {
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

  SystemSetting.findOne = ({ key }) => ({
    lean: async () => key === 'festival_wish' ? { value: savedWish } : null
  });
  SystemSetting.findOneAndUpdate = (_filter, update) => ({
    lean: async () => {
      savedWish = update.$set.value;
      return { value: savedWish };
    }
  });

  try {
    await handler({}, response);
    assert.equal(response.body.data.festivalKey, 'newyear');
    assert.match(response.body.data.title, /2027/);
    assert.equal(response.body.data.specialOffer, '');
  } finally {
    SystemSetting.findOne = originalFindOne;
    SystemSetting.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('stale disabled festival settings remain off', async () => {
  const layer = festivalModule.default.stack.find(item =>
    item.route?.path === '/' && item.route.methods.get
  );
  const handler = layer.route.stack.at(-1).handle;
  const originalFindOne = SystemSetting.findOne;
  const originalFindOneAndUpdate = SystemSetting.findOneAndUpdate;
  const response = {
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

  SystemSetting.findOne = ({ key }) => ({
    lean: async () => key === 'festival_wish'
      ? { value: { festivalKey: 'diwali', isActive: false, updatedAt: '2026-11-27T09:56:25.628Z' } }
      : null
  });
  SystemSetting.findOneAndUpdate = () => {
    assert.fail('Disabled settings must not be migrated');
  };

  try {
    await handler({}, response);
    assert.equal(response.body.data.festivalKey, 'diwali');
    assert.equal(response.body.data.isActive, false);
  } finally {
    SystemSetting.findOne = originalFindOne;
    SystemSetting.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('contact inquiry reads, updates, and deletes require an administrator', () => {
  for (const [path, method] of [
    ['/', 'get'],
    ['/:id/status', 'patch'],
    ['/:id', 'delete']
  ]) {
    const middleware = findRoute(contactModule.default, path, method);
    assert.ok(middleware.includes('verifyToken'), `${method.toUpperCase()} ${path} must verify authentication`);
    assert.ok(middleware.includes('requireAdmin'), `${method.toUpperCase()} ${path} must require admin`);
  }
  assert.equal(findRoute(contactModule.default, '/', 'post').includes('requireAdmin'), false);
});

test('contact lead stage only accepts known pipeline values', async () => {
  const layer = contactModule.default.stack.find(item =>
    item.route?.path === '/:id/status' && item.route.methods.patch
  );
  const handler = layer.route.stack.at(-1).handle;
  const originalUpdate = dbAdapter.update;
  const updates = [];
  dbAdapter.update = async (...args) => {
    updates.push(args);
    return { id: args[1], ...args[2] };
  };
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  try {
    await handler({ params: { id: 'INQ-1' }, body: { status: 'Qualified' } }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(updates[0][2].status, 'Qualified');

    await handler({ params: { id: 'INQ-1' }, body: { status: 'admin' } }, response);
    assert.equal(response.statusCode, 400);
    assert.equal(updates.length, 1);
  } finally {
    dbAdapter.update = originalUpdate;
  }
});

test('admission activation and modification routes require a verified administrator', () => {
  for (const [path, method] of [
    ['/:id/confirm', 'post'],
    ['/:id/status', 'patch'],
    ['/:id', 'put']
  ]) {
    const middleware = findRoute(admissionsModule.default, path, method);
    assert.ok(middleware.includes('verifyToken'), `${method.toUpperCase()} ${path} must verify authentication`);
    assert.ok(middleware.includes('requireAdmin'), `${method.toUpperCase()} ${path} must require admin`);
  }
});

test('student status controls require an administrator and preserve pending approval', async () => {
  const middleware = findRoute(studentsModule.default, '/:id/status', 'patch');
  assert.ok(middleware.includes('verifyToken'));
  assert.ok(middleware.includes('requireAdmin'));

  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/status' && item.route.methods.patch
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = { find: dbAdapter.find, update: dbAdapter.update };
  const updates = [];
  let records = {
    students: [{
      id: 'student-id',
      registrationNo: 'ITH-STATUS-1',
      email: 'student@example.com',
      admissionConfirmed: true,
      status: 'ACTIVE'
    }],
    admissions: [{
      id: 'admission-id',
      registrationNo: 'ITH-STATUS-1',
      email: 'student@example.com',
      admissionConfirmed: true,
      status: 'Confirmed'
    }],
    users: [{ id: 'user-id', email: 'student@example.com', role: 'student', verified: true, status: 'ACTIVE' }]
  };
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  dbAdapter.find = async collection => records[collection] || [];
  dbAdapter.update = async (collection, id, fields) => {
    updates.push({ collection, id, fields });
    return { ...fields, id };
  };

  try {
    await handler({ params: { id: 'ITH-STATUS-1' }, body: { active: false } }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(updates.length, 3);
    assert.equal(updates.find(update => update.collection === 'students').fields.status, 'INACTIVE');
    assert.equal(updates.find(update => update.collection === 'admissions').fields.accountStatus, 'INACTIVE');
    assert.equal(updates.find(update => update.collection === 'users').fields.status, 'INACTIVE');
    assert.equal(updates.find(update => update.collection === 'users').fields.verified, undefined);

    updates.length = 0;
    records = {
      students: [{ id: 'student-id', registrationNo: 'ITH-STATUS-1', email: 'student@example.com', status: 'PENDING_REVIEW' }],
      admissions: [{ id: 'admission-id', registrationNo: 'ITH-STATUS-1', email: 'student@example.com', status: 'Pending Verification' }],
      users: [{ id: 'user-id', email: 'student@example.com', role: 'student', verified: false, status: 'PENDING_REVIEW' }]
    };
    response.statusCode = 200;
    response.body = null;
    await handler({ params: { id: 'ITH-STATUS-1' }, body: { active: true } }, response);
    assert.equal(response.statusCode, 409);
    assert.equal(updates.length, 0);

    records = {
      students: [],
      admissions: [],
      users: [{ id: 'admin-id', email: 'admin@example.com', role: 'superadmin', verified: true }]
    };
    response.statusCode = 200;
    await handler({ params: { id: 'admin@example.com' }, body: { active: false } }, response);
    assert.equal(response.statusCode, 404);
    assert.equal(updates.length, 0);
  } finally {
    dbAdapter.find = original.find;
    dbAdapter.update = original.update;
  }
});

test('deactivated student accounts cannot sign in through either login route', async () => {
  const originalFind = dbAdapter.find;
  dbAdapter.find = async collection => collection === 'users'
    ? [{
      id: 'student-user',
      email: 'student@example.com',
      password: '$2b$12$not-used-in-this-test',
      role: 'student',
      verified: true,
      status: 'INACTIVE'
    }]
    : [];
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    const loginRoutes = [
      [authModule.default, '/login'],
      [studentsModule.default, '/login']
    ];
    for (const [router, path] of loginRoutes) {
      const layer = router.stack.find(item => item.route?.path === path && item.route.methods.post);
      assert.ok(layer, `Expected POST ${path} login route`);
      await layer.route.stack.at(-1).handle({
        body: { email: 'student@example.com', password: 'not-checked' }
      }, response);
      assert.equal(response.statusCode, 403);
      assert.match(response.body.message, /deactivated/i);
      response.statusCode = 200;
      response.body = null;
    }
  } finally {
    dbAdapter.find = originalFind;
  }
});

test('admission confirmation activates the existing pending student profile', async () => {
  const layer = admissionsModule.default.stack.find(item =>
    item.route?.path === '/:id/confirm' && item.route.methods.post
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = {
    findById: dbAdapter.findById,
    find: dbAdapter.find,
    findOne: dbAdapter.findOne,
    update: dbAdapter.update,
    create: dbAdapter.create
  };
  const updates = [];
  const creates = [];
  const admission = {
    id: 'admission-id',
    registrationNo: 'ITH-TEST-1',
    candidateName: 'Applicant',
    email: 'applicant@example.com',
    course: 'MERN'
  };
  const pendingStudent = { id: 'ITH-TEST-1', registrationNo: 'ITH-TEST-1', email: 'applicant@example.com' };
  const user = { id: 'user-id', email: admission.email };
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  dbAdapter.findById = async () => admission;
  dbAdapter.find = async () => [];
  dbAdapter.findOne = async (collection, query) => {
    if (collection === 'users') return user;
    if (collection === 'students') return query.registrationNo ? pendingStudent : null;
    return null;
  };
  dbAdapter.update = async (collection, id, fields) => {
    updates.push({ collection, id, fields });
    return { ...fields, id };
  };
  dbAdapter.create = async (collection, fields) => {
    creates.push({ collection, fields });
    return fields;
  };

  try {
    await handler({
      params: { id: admission.registrationNo },
      body: { userId: 'USR-TEST-1', feeStatus: 'Pending Verification', confirmedBy: 'untrusted caller' },
      user: { name: 'Verified Admin', role: 'superadmin' }
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);
    assert.equal(creates.some(entry => entry.collection === 'students'), false);
    const studentUpdate = updates.find(entry => entry.collection === 'students');
    assert.equal(studentUpdate.id, pendingStudent.id);
    assert.equal(studentUpdate.fields.status, 'ACTIVE');
    assert.equal(studentUpdate.fields.enrollmentNumber, 'USR-TEST-1');
    assert.equal(updates.find(entry => entry.collection === 'admissions').fields.confirmedBy, 'Verified Admin');
  } finally {
    Object.assign(dbAdapter, original);
  }
});

test('student password reset route enforces admin authorization', () => {
  const middleware = findRoute(studentsModule.default, '/:id/reset-password', 'post');
  assert.ok(middleware.includes('verifyToken'), 'POST /:id/reset-password must verify authentication');
  assert.ok(middleware.includes('requireAdmin'), 'POST /:id/reset-password must require admin');
});

test('student password reset by SuperAdmin auto-provisions user account when target matches admission userId', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/reset-password' && item.route.methods.post
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = {
    find: dbAdapter.find,
    findOne: dbAdapter.findOne,
    create: dbAdapter.create,
    update: dbAdapter.update
  };
  const creates = [];
  const updates = [];

  const admission = {
    id: 'adm-001',
    userId: 'USR-1789980325848',
    registrationNo: 'ITH-2026-513',
    candidateName: 'Anoop Mishra',
    email: 'anoopmishrapitz@gmail.com',
    course: 'NIELIT O/A Level Diploma',
    phone: '9795771806'
  };

  dbAdapter.find = async (collection) => {
    if (collection === 'admissions') return [admission];
    if (collection === 'students') return [];
    if (collection === 'users') return []; // User record missing initially
    return [];
  };
  dbAdapter.findOne = async () => null;
  dbAdapter.create = async (collection, fields) => {
    creates.push({ collection, fields });
    return { ...fields, id: fields.id || 'new-user-id' };
  };
  dbAdapter.update = async (collection, id, fields) => {
    updates.push({ collection, id, fields });
    return { ...fields, id };
  };

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await handler({
      params: { id: 'USR-1789980325848' },
      body: {
        newPassword: 'SecurePassword2026!',
        email: 'anoopmishrapitz@gmail.com',
        registrationNo: 'ITH-2026-513',
        candidateName: 'Anoop Mishra'
      },
      user: { name: 'Director', role: 'superadmin' }
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);

    // Verify user account was auto-provisioned
    const userCreate = creates.find(c => c.collection === 'users');
    assert.ok(userCreate, 'User account should be auto-created in users collection');
    assert.equal(userCreate.fields.email, 'anoopmishrapitz@gmail.com');
    assert.equal(userCreate.fields.role, 'student');
    assert.equal(userCreate.fields.status, 'ACTIVE');
    assert.equal(userCreate.fields.verified, true);
    assert.equal(userCreate.fields.password, 'SecurePassword2026!');

    // Verify admission was updated
    const admissionUpdate = updates.find(u => u.collection === 'admissions');
    assert.ok(admissionUpdate, 'Admission record should be confirmed');
    assert.equal(admissionUpdate.fields.admissionConfirmed, true);
    assert.equal(admissionUpdate.fields.plainPassword, 'SecurePassword2026!');
  } finally {
    Object.assign(dbAdapter, original);
  }
});

test('student password reset by SuperAdmin rejects attempting to reset administrator account', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/reset-password' && item.route.methods.post
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = { find: dbAdapter.find, findOne: dbAdapter.findOne };

  dbAdapter.find = async (collection) => {
    if (collection === 'users') {
      return [{ id: 'admin-1', email: 'admin@ithunt.com', role: 'superadmin' }];
    }
    return [];
  };
  dbAdapter.findOne = async () => null;

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await handler({
      params: { id: 'admin-1' },
      body: { newPassword: 'NewPassword123!' },
      user: { name: 'SuperAdmin', role: 'superadmin' }
    }, response);

    assert.equal(response.statusCode, 403);
    assert.equal(response.body.success, false);
  } finally {
    Object.assign(dbAdapter, original);
  }
});

test('authenticated student profile combines account, admission, and student details without exposing password', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/profile' && item.route.methods.get
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = { findById: dbAdapter.findById, find: dbAdapter.find };
  const records = {
    students: {
      id: 'ITH-TEST-1',
      enrollmentNumber: 'ITH-TEST-1',
      email: 'student@example.com',
      name: 'Student',
      phone: '123',
      totalFee: 12000,
      attendance: 87,
      attendanceRecords: [{ date: '2026-03-10', status: 'Present', subject: 'Web Development' }]
    },
    admissions: { id: 'ITH-TEST-1', email: 'student@example.com', address: 'Holagarh', fatherName: 'Parent' },
    users: { id: 'user-id', email: 'student@example.com', password: 'hashed-password', course: 'NIELIT' }
  };
  dbAdapter.findById = async collection => records[collection] || null;
  dbAdapter.find = async collection => collection === 'fees'
    ? [
      { studentId: 'ITH-TEST-1', receiptNo: 'REC-1', amount: '₹1,000', status: 'Paid' },
      { studentId: 'OTHER-STUDENT', receiptNo: 'REC-2', amount: '₹9,000', status: 'Paid' }
    ]
    : [];

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await handler({ user: { id: 'user-id', email: 'student@example.com', role: 'student', name: 'Student' } }, response);
    assert.equal(response.statusCode, 200);
    assert.equal(response.body.data.name, 'Student');
    assert.equal(response.body.data.address, 'Holagarh');
    assert.equal(response.body.data.course, 'NIELIT');
    assert.equal(response.body.data.attendance, 87);
    assert.deepEqual(response.body.data.attendanceRecords, [
      { date: '2026-03-10', status: 'Present', subject: 'Web Development' }
    ]);
    assert.deepEqual(response.body.data.feeRecords, [{
      receiptNo: 'REC-1',
      course: '',
      amount: '₹1,000',
      paymentMode: '',
      status: 'Paid',
      paymentDate: ''
    }]);
    assert.deepEqual(response.body.data.feeSummary, {
      totalFee: 12000,
      paidAmount: 1000,
      balanceDue: 11000
    });
    assert.equal('password' in response.body.data, false);
  } finally {
    dbAdapter.findById = original.findById;
    dbAdapter.find = original.find;
  }
});

test('administrator student records return only linked fee records and available attendance', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/records' && item.route.methods.get
  );
  assert.ok(layer, 'Expected GET /:id/records route');
  const middleware = layer.route.stack.map(item => item.name);
  assert.ok(middleware.includes('verifyToken'));
  assert.ok(middleware.includes('requireAdmin'));
  const handler = layer.route.stack.at(-1).handle;
  const original = { findById: dbAdapter.findById, find: dbAdapter.find };
  const student = {
    id: 'mongo-student-id',
    enrollmentNumber: 'ITH-TEST-1',
    registrationNo: 'ITH-TEST-1',
    email: 'student@example.com',
    totalFee: 5000,
    attendance: 91,
    attendanceRecords: [{ date: '2026-03-10', status: 'Present', subject: 'Web Development' }]
  };
  dbAdapter.findById = async collection => collection === 'students' ? student : null;
  dbAdapter.find = async collection => collection === 'fees'
    ? [
      { studentId: 'ITH-TEST-1', receiptNo: 'REC-1', amount: '₹1,000', status: 'Verified & Paid' },
      { studentId: 'ITH-TEST-1', receiptNo: 'REC-2', amount: '₹2,000', status: 'Pending Verification' },
      { studentId: 'OTHER-STUDENT', receiptNo: 'REC-3', amount: '₹9,000', status: 'Paid' }
    ]
    : [];
  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await handler({ params: { id: 'ITH-TEST-1' } }, response);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.data.feeRecords, [{
      receiptNo: 'REC-1',
      course: '',
      amount: '₹1,000',
      paymentMode: '',
      status: 'Verified & Paid',
      paymentDate: ''
    }, {
      receiptNo: 'REC-2',
      course: '',
      amount: '₹2,000',
      paymentMode: '',
      status: 'Pending Verification',
      paymentDate: ''
    }]);
    assert.equal(response.body.data.attendance, 91);
    assert.deepEqual(response.body.data.feeSummary, {
      totalFee: 5000,
      paidAmount: 1000,
      balanceDue: 4000
    });
    assert.equal(response.body.data.attendanceRecords.length, 1);
  } finally {
    dbAdapter.findById = original.findById;
    dbAdapter.find = original.find;
  }
});

test('student fee and attendance record creation requires administrator authorization', async () => {
  const feeLayer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/fees' && item.route.methods.post
  );
  const attendanceLayer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/attendance' && item.route.methods.post
  );
  assert.ok(feeLayer);
  assert.ok(attendanceLayer);
  for (const layer of [feeLayer, attendanceLayer]) {
    const middleware = layer.route.stack.map(item => item.name);
    assert.ok(middleware.includes('verifyToken'));
    assert.ok(middleware.includes('requireAdmin'));
  }

  const original = {
    findById: dbAdapter.findById,
    find: dbAdapter.find,
    create: dbAdapter.create,
    update: dbAdapter.update
  };
  const student = {
    id: 'student-id',
    enrollmentNumber: 'ITH-TEST-1',
    registrationNo: 'ITH-TEST-1',
    name: 'Student',
    email: 'student@example.com',
    course: 'Web Development',
    attendanceRecords: []
  };
  const admission = { id: 'admission-id', registrationNo: 'ITH-TEST-1', email: 'student@example.com' };
  const createdFees = [];
  const studentUpdates = [];
  const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  });

  dbAdapter.findById = async collection => collection === 'students' ? student : admission;
  dbAdapter.find = async collection => collection === 'fees'
    ? createdFees.map(({ fields }) => fields)
    : [];
  dbAdapter.create = async (collection, fields) => {
    createdFees.push({ collection, fields });
    return fields;
  };
  dbAdapter.update = async (collection, id, fields) => {
    studentUpdates.push({ collection, id, fields });
    return { ...student, ...fields, id };
  };

  try {
    const feeResponse = makeResponse();
    await feeLayer.route.stack.at(-1).handle({
      params: { id: 'ITH-TEST-1' },
      body: {
        amount: 1250,
        paymentDate: '2026-03-10',
        paymentMode: 'UPI',
        status: 'Verified & Paid'
      },
      user: { name: 'SuperAdmin' }
    }, feeResponse);
    assert.equal(feeResponse.statusCode, 201);
    assert.equal(createdFees[0].collection, 'fees');
    assert.equal(createdFees[0].fields.studentId, 'ITH-TEST-1');
    assert.match(feeResponse.body.data.feeRecord.receiptNo, /^REC-/);
    assert.equal(feeResponse.body.data.feeRecord.amount, '₹1,250');
    assert.deepEqual(feeResponse.body.data.feeSummary, {
      totalFee: null,
      paidAmount: 1250,
      balanceDue: null
    });

    const attendanceResponse = makeResponse();
    await attendanceLayer.route.stack.at(-1).handle({
      params: { id: 'ITH-TEST-1' },
      body: { date: '2026-03-11', status: 'Present', subject: 'Web Development' },
      user: { name: 'SuperAdmin' }
    }, attendanceResponse);
    assert.equal(attendanceResponse.statusCode, 201);
    assert.equal(studentUpdates[0].collection, 'students');
    assert.equal(studentUpdates[0].fields.attendanceRecords[0].status, 'Present');
    assert.equal(attendanceResponse.body.data.attendanceRecords[0].subject, 'Web Development');
  } finally {
    Object.assign(dbAdapter, original);
  }
});

test('administrator can set a student course total and balance uses paid records only', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/:id/fee-total' && item.route.methods.patch
  );
  assert.ok(layer);
  const middleware = layer.route.stack.map(item => item.name);
  assert.ok(middleware.includes('verifyToken'));
  assert.ok(middleware.includes('requireAdmin'));

  const original = {
    findById: dbAdapter.findById,
    find: dbAdapter.find,
    update: dbAdapter.update
  };
  const student = {
    id: 'student-id',
    enrollmentNumber: 'ITH-TEST-1',
    registrationNo: 'ITH-TEST-1',
    email: 'student@example.com'
  };
  const admission = { id: 'admission-id', registrationNo: 'ITH-TEST-1', email: 'student@example.com' };
  const updates = [];
  dbAdapter.findById = async collection => collection === 'students' ? student : admission;
  dbAdapter.find = async collection => collection === 'fees'
    ? [
      { studentId: 'ITH-TEST-1', amount: '₹4,000', status: 'Verified & Paid' },
      { studentId: 'ITH-TEST-1', amount: '₹2,000', status: 'Pending Verification' }
    ]
    : [];
  dbAdapter.update = async (collection, id, fields) => {
    updates.push({ collection, id, fields });
    return { ...(collection === 'students' ? student : admission), ...fields, id };
  };

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await layer.route.stack.at(-1).handle({
      params: { id: 'ITH-TEST-1' },
      body: { totalFee: 12000 }
    }, response);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(updates.map(update => update.collection), ['students', 'admissions']);
    assert.deepEqual(response.body.data.feeSummary, {
      totalFee: 12000,
      paidAmount: 4000,
      balanceDue: 8000
    });
  } finally {
    Object.assign(dbAdapter, original);
  }
});

test('student can update their profile by authenticated email and changes persist to linked records', async () => {
  const layer = studentsModule.default.stack.find(item =>
    item.route?.path === '/profile' && item.route.methods.put
  );
  const handler = layer.route.stack.at(-1).handle;
  const original = { find: dbAdapter.find, update: dbAdapter.update };
  const student = { id: 'ITH-TEST-1', email: 'student@example.com' };
  const admission = { id: 'ITH-TEST-1', email: 'student@example.com' };
  const updates = [];

  dbAdapter.find = async collection => {
    if (collection === 'students') return [student];
    if (collection === 'admissions') return [admission];
    return [];
  };
  dbAdapter.update = async (collection, id, fields) => {
    updates.push({ collection, id, fields });
    return { ...fields, id };
  };

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    const deniedResponse = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };
    await handler({
      body: { email: 'someone-else@example.com', name: 'Unauthorized change' },
      user: { email: 'student@example.com', role: 'student' }
    }, deniedResponse);
    assert.equal(deniedResponse.statusCode, 403);
    assert.equal(updates.length, 0);

    await handler({
      body: {
        email: 'student@example.com',
        name: 'Updated Student',
        fullName: 'Updated Student',
        candidateName: 'Updated Student',
        phone: '9876543210',
        mobile: '9876543210',
        address: 'Updated address',
        guardianName: 'Updated guardian'
      },
      user: { id: 'different-mongo-id', email: 'student@example.com', role: 'student' }
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.success, true);
    assert.equal(updates.find(update => update.collection === 'students').id, student.id);
    const admissionUpdate = updates.find(update => update.collection === 'admissions');
    assert.equal(admissionUpdate.fields.address, 'Updated address');
    assert.equal(admissionUpdate.fields.fatherName, 'Updated guardian');
    const userUpdate = updates.find(update => update.collection === 'users');
    assert.equal(userUpdate.id, 'student@example.com');
    assert.equal(userUpdate.fields.name, 'Updated Student');
  } finally {
    Object.assign(dbAdapter, original);
  }
});

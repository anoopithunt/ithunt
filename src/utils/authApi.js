const AUTH_SESSION_KEY = 'ithunt.auth-session';

async function requestJson(path, { method = 'GET', token, data } = {}) {
  const headers = { Accept: 'application/json' };
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, {
    method,
    headers,
    ...(data !== undefined ? { body: JSON.stringify(data) } : {})
  });

  let result;
  try {
    result = await response.json();
  } catch {
    const error = new Error('The server returned an unreadable response.');
    error.status = response.status;
    throw error;
  }
  if (!response.ok || result.success === false) {
    const error = new Error(result.message || result.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return result;
}

export function signIn(credentials) {
  return requestJson('/api/auth/login', { method: 'POST', data: credentials });
}

export function signUpStudent(details) {
  return requestJson('/api/students/register', { method: 'POST', data: details });
}

export async function getStudentProfile(token) {
  const response = await requestJson('/api/students/profile', { token });
  return response.data;
}

export async function updateStudentProfile(token, details) {
  return requestJson('/api/students/profile', { method: 'PUT', token, data: details });
}

export async function getAdmissions(token) {
  const response = await requestJson('/api/admissions', { token });
  return response.admissions || response.data || [];
}

export async function getStudents(token) {
  const response = await requestJson('/api/students', { token });
  return response.students || response.data || [];
}

export async function getEmployees(token) {
  const response = await requestJson('/api/auth/users', { token });
  return (response.users || response.data || []).filter(user =>
    user.role && user.role !== 'student' && user.role !== 'superadmin'
  );
}

export function createEmployee(token, details) {
  return requestJson('/api/auth/users', {
    method: 'POST',
    token,
    data: details
  });
}

export function updateEmployee(token, employeeId, details) {
  return requestJson(`/api/auth/users/${encodeURIComponent(employeeId)}`, {
    method: 'PUT',
    token,
    data: details
  });
}

export function deleteEmployee(token, employeeId) {
  return requestJson(`/api/auth/users/${encodeURIComponent(employeeId)}`, {
    method: 'DELETE',
    token
  });
}

export async function getEmployeeTermsPolicy(token) {
  const response = await requestJson('/api/employee-workforce/terms', { token });
  return response.data;
}

export async function saveEmployeeTermsPolicy(token, text) {
  return requestJson('/api/employee-workforce/terms', {
    method: 'PUT',
    token,
    data: { text }
  });
}

export async function approveEmployeeTermsPolicy(token) {
  return requestJson('/api/employee-workforce/terms/approve', {
    method: 'POST',
    token,
    data: {}
  });
}

export async function getEmployeeWorkforce(token, employeeId) {
  const response = await requestJson(`/api/employee-workforce/${encodeURIComponent(employeeId)}`, { token });
  return response.data;
}

export function addEmployeeSalaryCredit(token, employeeId, details) {
  return requestJson(`/api/employee-workforce/${encodeURIComponent(employeeId)}/salary-credits`, {
    method: 'POST',
    token,
    data: details
  });
}

export function addEmployeeLeaveRecord(token, employeeId, details) {
  return requestJson(`/api/employee-workforce/${encodeURIComponent(employeeId)}/leave-records`, {
    method: 'POST',
    token,
    data: details
  });
}

export function addEmployeePointRecord(token, employeeId, details) {
  return requestJson(`/api/employee-workforce/${encodeURIComponent(employeeId)}/point-records`, {
    method: 'POST',
    token,
    data: details
  });
}

export async function getOwnEmployeeWorkforce(token) {
  const response = await requestJson('/api/employee-workforce/me', { token });
  return response.data;
}

export function acknowledgeEmployeeTerms(token, version) {
  return requestJson('/api/employee-workforce/me/terms-acceptance', {
    method: 'POST',
    token,
    data: { version, acknowledged: true }
  });
}

export function updateStudent(token, studentId, details) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}`, {
    method: 'PUT',
    token,
    data: details
  });
}

export function getStudentRecords(token, studentId) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}/records`, { token });
}

export function addStudentFeeRecord(token, studentId, details) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}/fees`, {
    method: 'POST',
    token,
    data: details
  });
}

export function updateStudentTotalFee(token, studentId, totalFee) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}/fee-total`, {
    method: 'PATCH',
    token,
    data: { totalFee }
  });
}

export function addStudentAttendanceRecord(token, studentId, details) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}/attendance`, {
    method: 'POST',
    token,
    data: details
  });
}

export function setStudentActive(token, studentId, active) {
  return requestJson(`/api/students/${encodeURIComponent(studentId)}/status`, {
    method: 'PATCH',
    token,
    data: { active }
  });
}

export async function approveAdmission(token, admissionId) {
  return requestJson(`/api/admissions/${encodeURIComponent(admissionId)}/confirm`, {
    method: 'POST',
    token,
    data: {}
  });
}

function getTokenExpiry(token) {
  const payloadSegment = token.split('.')[1];
  if (!payloadSegment) return null;

  try {
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const decoded = atob(paddedBase64);
    const bytes = Uint8Array.from(decoded, character => character.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    return typeof payload.exp === 'number' ? payload.exp : null;
  } catch {
    return null;
  }
}

export function getStoredAuthSession() {
  const storedSession = sessionStorage.getItem(AUTH_SESSION_KEY);
  if (!storedSession) return null;

  let session;
  try {
    session = JSON.parse(storedSession);
  } catch {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }

  const expiresAt = typeof session?.token === 'string' ? getTokenExpiry(session.token) : null;
  if (!session?.user || !expiresAt || expiresAt * 1000 <= Date.now()) {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }

  return session;
}

export function saveAuthSession(session) {
  const expiresAt = typeof session?.token === 'string' ? getTokenExpiry(session.token) : null;
  if (!session?.user || !expiresAt || expiresAt * 1000 <= Date.now()) {
    throw new Error('The server returned an invalid or expired login session.');
  }

  sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
}

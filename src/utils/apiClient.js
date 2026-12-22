import { CONTENT_DATA } from '../data/contentData.js';

const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : (typeof process !== 'undefined' ? process.env : {});
const RAW_API_URL = (
  env.VITE_API_URL ||
  env.VITE_API_BASE_URL ||
  ''
).trim();

const IS_LOCAL_DEV = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const HAS_LOCAL_API_URL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(RAW_API_URL);

// Connected REST API & Database Endpoint (defaults to /api which proxies to port 3000)
export const API_BASE_URL = ((!RAW_API_URL || (!IS_LOCAL_DEV && HAS_LOCAL_API_URL)) ? '/api' : RAW_API_URL).replace(/\/+$/, '');

let memoryToken = null;

// ==============================================================================
// Normalization Helpers for Clean Data Models Across UI
// ==============================================================================
export const normalizeAdmission = (a) => ({
  ...a,
  id: a.id || a.registrationNumber || a.registrationNo || `ADM-${Date.now()}`,
  registrationNo: a.registrationNumber || a.registrationNo || a.id || `ITH-${Math.floor(100000 + Math.random() * 900000)}`,
  candidateName: a.candidateName || a.fullName || a.name || 'Candidate',
  fullName: a.fullName || a.candidateName || a.name || 'Candidate',
  fatherName: a.fatherName || '—',
  motherName: a.motherName || '—',
  mobile: a.mobile || a.phone || '',
  phone: a.phone || a.mobile || '',
  email: a.email || '',
  course: a.course || a.track || "NIELIT 'A' Level Diploma",
  track: a.course || a.track || "NIELIT 'A' Level Diploma",
  district: a.district || a.city || 'Prayagraj',
  gender: a.gender || 'Male',
  dob: a.dob || '2004-01-01',
  date: a.date || (a.createdAt ? new Date(a.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB')),
  time: a.time || (a.createdAt ? new Date(a.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '10:00 AM'),
  status: a.status || (a.admissionConfirmed ? 'Confirmed' : 'Pending Verification'),
  feeStatus: a.feeStatus || 'Pending Verification',
  amountPaid: a.amountPaid || '₹5,000',
  userId: a.userId || (a.admissionConfirmed ? (a.enrollmentNumber || a.registrationNo) : ''),
  enrollmentNumber: a.enrollmentNumber || a.userId || a.registrationNo,
  admissionConfirmed: !!(a.admissionConfirmed || a.status === 'Confirmed')
});

export const normalizeStudent = (s) => {
  const safeStudent = { ...s };
  delete safeStudent.password;
  return {
    ...safeStudent,
    id: s.id || s.userId || `STU-${Date.now()}`,
    userId: s.userId || s.id,
    enrollmentNumber: s.enrollmentNumber || s.registrationNo || (s.userId && s.userId.startsWith('ITH-') ? s.userId : `ITH-2026-STU${Math.floor(1000 + Math.random() * 9000)}`),
    name: s.name || s.fullName || s.candidateName || 'Student',
    fullName: s.fullName || s.name || s.candidateName || 'Student',
    candidateName: s.candidateName || s.fullName || s.name || 'Student',
    email: s.email || '',
    phone: s.phone || s.mobile || '',
    mobile: s.mobile || s.phone || '',
    course: s.course || 'MERN Stack Developer',
    batch: s.batch || '2026',
    academicStatus: s.academicStatus || s.status || (s.admissionConfirmed ? 'ACTIVE' : 'PENDING_REVIEW'),
    status: s.status || s.academicStatus || (s.admissionConfirmed ? 'ACTIVE' : 'PENDING_REVIEW'),
    admissionConfirmed: !!(s.admissionConfirmed || s.status === 'Confirmed' || s.academicStatus === 'ACTIVE'),
    gender: s.gender || 'Male',
    dob: s.dob || '2004-01-01',
    address: s.address || 'Holagarh, Prayagraj',
    guardianName: s.guardianName || '—',
    guardianPhone: s.guardianPhone || '—',
    bio: s.bio || '',
    createdAt: s.createdAt ? (String(s.createdAt).includes('/') ? s.createdAt : new Date(s.createdAt).toLocaleDateString('en-GB')) : new Date().toLocaleDateString('en-GB'),
    createdAtFormatted: s.createdAt ? (String(s.createdAt).includes('/') ? s.createdAt : new Date(s.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })) : 'Recent'
  };
};

export const normalizeNielitProject = (p) => ({
  id: p.id || p.regNo || p.registrationNo || p.nielitRegNo || `NIELIT-${Date.now()}`,
  registrationNo: p.regNo || p.registrationNo || p.nielitRegNo || p.id,
  nielitRegNo: p.nielitRegNo || p.regNo || p.registrationNo || p.id,
  candidateName: p.studentName || p.candidateName || p.fullName || p.name || 'Candidate',
  studentName: p.studentName || p.candidateName || p.fullName || p.name || 'Candidate',
  fatherName: p.fatherName || '—',
  motherName: p.motherName || '—',
  mobile: p.mobile || p.phone || '',
  level: p.level || p.nielitLevel || 'O Level',
  projectTitle: p.projectTitle || p.title || 'MERN Stack Web Development',
  guideName: p.guideName || 'Mr. Sushil Kumar',
  guideQualification: p.guideQualification || 'MCA (Computer Science)',
  guideDesignation: p.guideDesignation || 'Laravel/NodeJS Developer',
  status: p.status || 'Submitted',
  date: p.date || (p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB')),
  feePaid: p.feePaid || p.amount || '₹1,000',
  utrNo: p.utrNo || p.utrNumber || 'UPI/Verified',
  accountHolderName: p.accountHolderName || p.candidateName || '',
  paymentRemark: p.paymentRemark || 'Paid'
});

export const normalizeCourse = (c) => ({
  ...c,
  id: c.id || c.code || c._id || `CRS-${Date.now()}`,
  code: c.code || c.slug || c.id || 'PROGRAM',
  title: c.title || c.name || 'Software Engineering Course',
  name: c.name || c.title || 'Software Engineering Course',
  category: c.category || c.categoryName || 'Software Engineering',
  categoryName: c.categoryName || c.category || 'Software Engineering',
  duration: c.duration || '6 Months',
  fee: c.fee || c.amount || '₹15,000',
  badge: c.badge || 'Popular',
  description: c.description || 'Comprehensive industry-aligned software engineering diploma.',
  certification: c.certification || c.certificate || 'ISO 9001:2015 & Govt. Recognized',
  certificate: c.certificate || c.certification || 'ISO 9001:2015 & Govt. Recognized',
  image: c.image || 'img/code.jpg',
  status: c.status || 'ACTIVE'
});

export const normalizeJobApplication = (j) => ({
  id: j.id || `JOB-${Date.now()}`,
  name: j.name || j.fullName || 'Applicant',
  fullName: j.name || j.fullName || 'Applicant',
  position: j.position || j.role || j.jobTitle || 'Faculty Instructor',
  role: j.position || j.role || j.jobTitle || 'Faculty Instructor',
  phone: j.phone || j.mobile || '',
  mobile: j.phone || j.mobile || '',
  email: j.email || '',
  experience: j.experience || 'Entry Level / Fresher',
  resumeLink: j.resumeLink || j.resume || j.portfolioUrl || '',
  portfolio: j.portfolioUrl || j.portfolio || j.resumeLink || '',
  status: j.status === 'PENDING_REVIEW' ? 'Pending Review' : (j.status || 'Pending Review'),
  date: j.date || (j.createdAt ? new Date(j.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'))
});

export const normalizeRsvp = (r) => ({
  id: r.id || `RSVP-${Date.now()}`,
  name: r.candidateName || r.name || r.fullName || 'Attendee',
  candidateName: r.candidateName || r.name || r.fullName || 'Attendee',
  email: r.email || '',
  phone: r.phone || r.mobile || '',
  mobile: r.phone || r.mobile || '',
  eventTitle: r.eventName || r.eventTitle || r.title || 'IT HUNT Tech Summit 2026',
  college: r.college || '',
  status: r.status || 'Confirmed',
  date: r.date || (r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'))
});

export const normalizeEventCatalog = (e) => ({
  id: e.id || e.slug || e._id || `EVT-${Date.now()}`,
  title: e.title || e.name || 'Campus Event',
  name: e.title || e.name || 'Campus Event',
  category: e.category || 'Workshop',
  date: e.date || 'TBA',
  time: e.time || '10:00 AM - 04:00 PM',
  venue: e.venue || e.location || 'IT HUNT Tech Campus, Prayagraj',
  location: e.location || e.venue || 'IT HUNT Tech Campus, Prayagraj',
  status: e.status || 'UPCOMING',
  description: e.description || '',
  badge: e.badge || 'Featured',
  seats: e.seats || e.capacity || 100,
  rsvpsCount: e.rsvpsCount || 0
});

export const normalizeReview = (r) => ({
  id: r.id || `REV-${Date.now()}`,
  name: r.name || r.fullName || 'Verified Student',
  role: r.role || r.course || 'Alumni / Student',
  course: r.role || r.course || 'IT Track',
  rating: Number(r.rating) || 5,
  comment: r.reviewText || r.review || r.comment || '',
  review: r.reviewText || r.review || r.comment || '',
  reviewText: r.reviewText || r.review || r.comment || '',
  category: r.category || '💻 Labs & Workstations',
  avatar: r.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=60',
  date: r.date || (r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB')),
  verified: r.verified === true,
  approved: r.approved === true,
  consentToPublish: r.consentToPublish === true
});

export const normalizeInternship = (i) => ({
  id: i.id || `INT-${Date.now()}`,
  candidateName: i.candidateName || i.fullName || i.name || 'Applicant',
  name: i.candidateName || i.fullName || i.name || 'Applicant',
  email: i.email || '',
  phone: i.phone || i.mobile || '',
  mobile: i.phone || i.mobile || '',
  track: i.track || i.internshipTrack || 'Full Stack MERN',
  duration: i.duration || '6 Months',
  status: i.status || 'Active Internship',
  appliedAt: i.appliedAt || (i.createdAt ? new Date(i.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'))
});

export const normalizeFee = (f) => ({
  id: f.id || f.transactionId || `FEE-${Date.now()}`,
  studentId: f.studentId || f.userId || '',
  studentName: f.studentName || f.name || 'Student',
  receiptNo: f.receiptNumber || f.receiptNo || f.utrNo || `REC-${Math.floor(10000 + Math.random() * 90000)}`,
  receiptNumber: f.receiptNumber || f.receiptNo || '',
  course: f.courseName || f.course || 'IT Masterclass',
  amount: f.amount ? (String(f.amount).startsWith('₹') ? f.amount : `₹${Number(f.amount).toLocaleString('en-IN')}`) : '₹5,000',
  amountPaid: f.amountPaid || (f.amount ? (String(f.amount).startsWith('₹') ? f.amount : `₹${Number(f.amount).toLocaleString('en-IN')}`) : '₹5,000'),
  paymentMode: f.paymentMode || f.mode || 'Online UPI',
  status: f.status === 'PAID' ? 'Verified & Paid' : (f.status || 'Paid & Verified'),
  date: f.paymentDate ? new Date(f.paymentDate).toLocaleDateString('en-GB') : (f.createdAt ? new Date(f.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'))
});

export const normalizeCertificate = (c) => ({
  id: c.id || c._id || `CERT-${Date.now()}`,
  certNo: c.certificateNumber || c.certNo || `ITH-CERT-${Math.floor(10000 + Math.random() * 90000)}`,
  certificateNumber: c.certificateNumber || c.certNo || '',
  type: c.type || (String(c.certNo || c.certificateNumber || '').includes('-EXP-') ? 'experience' : 'course'),
  studentName: c.studentName || c.candidateName || 'Engineer',
  candidateName: c.studentName || c.candidateName || 'Engineer',
  course: c.courseName || c.course || c.program || (c.type === 'experience' ? (c.role || 'Software Engineering Internship') : 'Full Stack Software Engineering'),
  courseName: c.courseName || c.course || c.program || '',
  role: c.role || c.designation || (c.type === 'experience' ? 'Full Stack Developer Intern' : ''),
  designation: c.designation || c.role || '',
  department: c.department || 'Software Solutions & Cloud Services',
  duration: c.duration || '6 Months',
  startDate: c.startDate || '',
  endDate: c.endDate || '',
  technologies: c.technologies || c.techStack || 'React.js, Node.js, Express, MongoDB, Cloud Solutions',
  performance: c.performance || 'Outstanding',
  grade: c.grade || (c.type === 'experience' ? 'Grade A (Outstanding)' : 'A+'),
  authorizedSignatory: c.authorizedSignatory || 'Er. Lakshman Singh Chauhan',
  issueDate: c.issueDate ? (String(c.issueDate).includes('/') ? c.issueDate : new Date(c.issueDate).toLocaleDateString('en-GB')) : new Date().toLocaleDateString('en-GB'),
  status: c.status === 'VERIFIED_ACTIVE' ? 'Verified & Active' : (c.status || 'Verified & Issued'),
  verificationUrl: c.verificationUrl || `https://ithunt.vercel.app/api/certificates/verify/${c.certNo || c.certificateNumber || ''}`
});

export const normalizeProject = (p) => ({
  id: p.id || `PRJ-${Date.now()}`,
  title: p.title || p.projectTitle || 'Capstone Project',
  projectTitle: p.title || p.projectTitle || 'Capstone Project',
  studentName: p.authorName || p.studentName || p.candidateName || 'Student Developer',
  techStack: Array.isArray(p.techStack) ? p.techStack.join(', ') : (p.techStack || 'React, Node.js, MongoDB'),
  repoUrl: p.githubUrl || p.repoUrl || 'https://github.com/ithunt',
  liveUrl: p.liveUrl || 'https://ithunt.in',
  status: p.status === 'APPROVED' ? 'Completed & Approved' : (p.status || 'Completed & Deployed'),
  submittedAt: p.submittedAt || (p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'))
});

export const normalizeContactInquiry = (c) => ({
  id: c.id || `INQ-${Date.now()}`,
  name: c.name || c.fullName || 'Inquirer',
  fullName: c.name || c.fullName || 'Inquirer',
  email: c.email || '',
  phone: c.phone || c.mobile || '',
  mobile: c.phone || c.mobile || '',
  subject: c.subject || 'Course Enquiry',
  message: c.message || '',
  status: c.status || 'New',
  source: c.source || 'website',
  createdAt: c.createdAt ? (String(c.createdAt).includes('/') ? c.createdAt : new Date(c.createdAt).toLocaleDateString('en-GB')) : new Date().toLocaleDateString('en-GB')
});

export const normalizeUser = (u) => ({
  id: u.id || `USR-${Date.now()}`,
  name: u.name || 'User',
  email: u.email || '',
  role: u.role || 'student',
  phone: u.phone || '',
  course: u.course || '',
  designation: u.designation || '',
  verified: u.verified !== undefined ? u.verified : true,
  createdAt: u.createdAt ? (String(u.createdAt).includes('/') ? u.createdAt : new Date(u.createdAt).toLocaleDateString('en-GB')) : new Date().toLocaleDateString('en-GB')
});



/**
 * Standard Core API Request Handler with automatic Auth header attachment & response unwrapping
 */
export async function apiRequest(endpoint, options = {}, isRetry = false) {
  const { timeoutMs = 20000, ...requestOptions } = options;
  let token = (typeof localStorage !== 'undefined') ? (
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    localStorage.getItem('adminToken')
  ) : null;
  if (!token && typeof sessionStorage !== 'undefined') {
    try {
      token = JSON.parse(sessionStorage.getItem('ithunt_superadmin_auth') || '{}').token;
    } catch (e) { token = null; }
  }
  if (!token && typeof localStorage !== 'undefined') {
    try {
      token = JSON.parse(localStorage.getItem('ithunt_superadmin_auth') || '{}').token;
    } catch (e) { token = null; }
  }

  if (!token && memoryToken) token = memoryToken;

  const isPublicGet = (!requestOptions.method || requestOptions.method === 'GET') && (
    endpoint.includes('/courses') ||
    endpoint.includes('/events') ||
    endpoint.includes('/reviews') ||
    endpoint.includes('/projects') ||
    endpoint.includes('/certificates/verify')
  );
  const isPublicAuthEndpoint = [
    '/auth/login',
    '/auth/forgot-password',
    '/auth/reset-password'
  ].includes(endpoint);

  if (!token && !isPublicGet && !isPublicAuthEndpoint) {
    token = await ensureAuthToken();
  }

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...requestOptions.headers
  };

  const baseUrl = (API_BASE_URL || '/api').replace(/\/+$/, '');
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${cleanEndpoint}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response;
    try {
      response = await fetch(url, { ...requestOptions, headers, signal: requestOptions.signal || controller.signal });
    } catch (netErr) {
      // If relative URL failed on localhost, retry directly against port 3000 if dev server exists
      if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        const directUrl = `http://127.0.0.1:3000${cleanEndpoint.startsWith('/api') ? cleanEndpoint : '/api' + cleanEndpoint}`;
        response = await fetch(directUrl, { ...requestOptions, headers, signal: requestOptions.signal || controller.signal }).catch(() => null);
        if (!response) throw netErr;
      } else {
        throw netErr;
      }
    } finally {
      clearTimeout(timeoutId);
    }

    // Handle token expiration / 401 unauthorized gracefully
    if (response.status === 401 && !isRetry && !isPublicAuthEndpoint) {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        localStorage.removeItem('adminToken');
      }
      memoryToken = null;
      const newToken = await ensureAuthToken(true);
      if (newToken) {
        return apiRequest(endpoint, options, true);
      }
    }

    const data = await response.json().catch(() => ({ success: response.ok }));
    if (!response.ok && !data.success) {
      return {
        success: false,
        error: data.message || 'API request failed',
        status: response.status,
        ...(data.pending ? { pending: true } : {})
      };
    }

    return data.data !== undefined ? data.data : data;
  } catch (err) {
    console.warn(`Notice loading ${endpoint} from REST API:`, err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Specific Module Helpers (Universal API Object)
 */
export const API = {
  // Students
  getStudents: (params = '') => apiRequest(`/students${params ? '?' + (typeof params === 'string' ? params : new URLSearchParams(params)) : ''}`),
  getStudent: (id) => apiRequest(`/students/${id}`),
  registerStudent: (studentData) => apiRequest('/students/register', { method: 'POST', body: JSON.stringify(studentData) }),
  updateStudent: (id, updates) => apiRequest(`/students/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
  deleteStudent: (id) => apiRequest(`/students/${id}`, { method: 'DELETE' }),

  // Admissions
  getAdmissions: () => apiRequest('/admissions'),
  getAdmission: (id) => apiRequest(`/admissions/${id}`),
  updateAdmission: (id, data) => apiRequest(`/admissions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Courses
  getCourses: () => apiRequest('/courses'),
  getCourse: (id) => apiRequest(`/courses/${id}`),
  saveCourse: (data) => apiRequest('/courses', { method: 'POST', body: JSON.stringify(data) }),
  updateCourse: (id, data) => apiRequest(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCourse: (id) => apiRequest(`/courses/${id}`, { method: 'DELETE' }),
  applyAdmission: (admissionData) => apiRequest('/admissions', { method: 'POST', body: JSON.stringify(admissionData) }),
  confirmAdmission: (id, payload = {}) => apiRequest(`/admissions/${id}/confirm`, { method: 'POST', body: JSON.stringify(payload) }),
  updateAdmissionStatus: (id, status, feeStatus) => apiRequest(`/admissions/${id}/status`, { method: 'PATCH', body: JSON.stringify(typeof status === 'object' ? status : { status, ...(feeStatus ? { feeStatus } : {}) }) }),
  deleteAdmission: (id) => apiRequest(`/admissions/${id}`, { method: 'DELETE' }),
  resetStudentPassword: (id, payload) => {
    const body = typeof payload === 'string' ? { newPassword: payload } : payload;
    return apiRequest(`/students/${encodeURIComponent(id)}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  // NIELIT Project Submissions
  getNielitProjects: () => apiRequest('/nielit-projects'),
  getNielitProject: (id) => apiRequest(`/nielit-projects/${id}`),
  submitNielitProject: (data) => apiRequest('/nielit-projects', { method: 'POST', body: JSON.stringify(data) }),
  updateNielitProject: (id, data) => apiRequest(`/nielit-projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteNielitProject: (id) => apiRequest(`/nielit-projects/${id}`, { method: 'DELETE' }),

  // Careers / Job Applications
  getCareers: () => apiRequest('/careers/applications'),
  applyJob: (jobData) => apiRequest('/careers/apply', { method: 'POST', body: JSON.stringify(jobData) }),
  updateJobStatus: (id, status) => apiRequest(`/careers/applications/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteJobApplication: (id) => apiRequest(`/careers/applications/${id}`, { method: 'DELETE' }),

  // Internships
  getInternshipApplications: () => apiRequest('/internships/applications'),
  applyInternship: (data) => apiRequest('/internships/apply', { method: 'POST', body: JSON.stringify(data) }),
  saveInternship: (data) => apiRequest('/internships', { method: 'POST', body: JSON.stringify(data) }),
  updateInternship: (id, data) => apiRequest(`/internships/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInternship: (id) => apiRequest(`/internships/${id}`, { method: 'DELETE' }),
  updateInternshipStatus: (id, status) => apiRequest(`/internships/applications/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Events & RSVPs
  getEventsCatalog: () => apiRequest('/events'),
  saveEvent: (data) => apiRequest('/events', { method: 'POST', body: JSON.stringify(data) }),
  updateEvent: (id, data) => apiRequest(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id) => apiRequest(`/events/${id}`, { method: 'DELETE' }),
  getEvents: () => apiRequest('/events/rsvps'),
  submitRsvp: (rsvpData) => apiRequest('/events/rsvp', { method: 'POST', body: JSON.stringify(rsvpData) }),
  deleteRsvp: (id) => apiRequest(`/events/rsvps/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: () => apiRequest('/reviews'),
  getAdminReviews: () => apiRequest('/reviews/admin'),
  submitReview: (reviewData) => apiRequest('/reviews', { method: 'POST', body: JSON.stringify(reviewData) }),
  approveReview: (id) => apiRequest(`/reviews/admin/${id}/approve`, { method: 'PATCH' }),
  deleteReview: (id) => apiRequest(`/reviews/${id}`, { method: 'DELETE' }),

  // Fees Ledger
  getFees: () => apiRequest('/fees'),
  getStudentFees: (studentId) => apiRequest(`/fees/student/${studentId}`),
  recordFee: (feeData) => apiRequest('/fees/record', { method: 'POST', body: JSON.stringify(feeData) }),
  updateFee: (id, feeData) => apiRequest(`/fees/${id}`, { method: 'PUT', body: JSON.stringify(feeData) }),
  deleteFee: (id) => apiRequest(`/fees/${id}`, { method: 'DELETE' }),

  // Certificates
  getCertificates: () => apiRequest('/certificates'),
  verifyCertificate: (certNo) => apiRequest(`/certificates/verify/${certNo}`),
  issueCertificate: (certData) => apiRequest('/certificates', { method: 'POST', body: JSON.stringify(certData) }),
  deleteCertificate: (id) => apiRequest(`/certificates/${id}`, { method: 'DELETE' }),

  // Projects (General / Capstone)
  getProjects: (params = '') => apiRequest(`/projects${params ? '?' + (typeof params === 'string' ? params : new URLSearchParams(params)) : ''}`),
  getProject: (id) => apiRequest(`/projects/${id}`),
  submitProject: (projectData) => apiRequest('/projects/submit', { method: 'POST', body: JSON.stringify(projectData) }),
  updateProject: (id, updates) => apiRequest(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
  deleteProject: (id) => apiRequest(`/projects/${id}`, { method: 'DELETE' }),

  // Contact Inquiries
  getContactInquiries: () => apiRequest('/contact'),
  submitContactInquiry: (data) => apiRequest('/contact', { method: 'POST', body: JSON.stringify(data) }),
  updateContactInquiryStatus: (id, status) => apiRequest(`/contact/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteContactInquiry: (id) => apiRequest(`/contact/${id}`, { method: 'DELETE' }),

  // Auth & Admin Users
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  requestPasswordReset: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }), timeoutMs: 20000 }),
  resetPassword: (token, password) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  getUsers: () => apiRequest('/auth/users'),
  createUser: (data) => apiRequest('/auth/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id, data) => apiRequest(`/auth/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id) => apiRequest(`/auth/users/${id}`, { method: 'DELETE' }),
  getDashboardStats: () => apiRequest('/admin/stats'),
  getRolePermissions: () => apiRequest('/admin/role-permissions'),
  saveRolePermissions: (permissions) => apiRequest('/admin/role-permissions', {
    method: 'PUT',
    body: JSON.stringify({ permissions })
  }),
  syncDatabase: () => apiRequest('/admin/stats'),

  // Dynamic Festival Wishes & Presets (Synchronized across all locations)
  getFestivalWish: () => apiRequest('/festival-wish'),
  updateFestivalWish: (wishData) => apiRequest('/festival-wish', { method: 'PUT', body: JSON.stringify(wishData) }),
  getFestivalPresets: () => apiRequest('/festival-wish/presets'),
  saveFestivalPresets: (presets) => apiRequest('/festival-wish/presets', { method: 'PUT', body: JSON.stringify(presets) })
};

let authTokenPromise = null;

/**
 * Helper to retrieve stored auth token or automatically authenticate with default admin
 */
export async function ensureAuthToken(forceFresh = false) {
  if (authTokenPromise && !forceFresh) return authTokenPromise;

  authTokenPromise = (async () => {
    try {
      if (!forceFresh) {
        const stored = (typeof localStorage !== 'undefined') ? (
          localStorage.getItem('token') ||
          localStorage.getItem('authToken') ||
          localStorage.getItem('adminToken')
        ) : null;
        if (stored) return stored;

        if (typeof sessionStorage !== 'undefined') {
          try {
            const sessToken = JSON.parse(sessionStorage.getItem('ithunt_superadmin_auth') || '{}').token;
            if (sessToken) return sessToken;
          } catch (e) { }
        }
        if (typeof localStorage !== 'undefined') {
          try {
            const localToken = JSON.parse(localStorage.getItem('ithunt_superadmin_auth') || '{}').token;
            if (localToken) return localToken;
          } catch (e) { }
        }
        if (memoryToken) return memoryToken;
      }
      return memoryToken || null;
    } catch (e) { }
    return null;
  })().finally(() => {
    authTokenPromise = null;
  });

  return authTokenPromise;
}

/**
 * Submit online admission registration to backend REST API
 */
export async function submitAdmissionToBackend(data) {
  const payload = {
    fullName: data.fullName || data.candidateName || data.name || '',
    candidateName: data.candidateName || data.fullName || data.name || '',
    email: data.email || '',
    phone: data.phone || data.mobile || '',
    mobile: data.mobile || data.phone || '',
    course: data.course || '',
    track: data.track || data.course || '',
    qualification: data.qualification || '',
    address: data.address || '',
    fatherName: data.fatherName || '',
    motherName: data.motherName || '',
    dob: data.dob || '',
    gender: data.gender || '',
    district: data.district || '',
    registrationNumber: data.registrationNo || data.registrationNumber || data.id,
    registrationNo: data.registrationNo || data.registrationNumber || data.id,
    status: data.status || 'Pending Verification',
    password: data.password
  };

  try {
    const res = await API.applyAdmission(payload);
    if (!res || res.success === false) {
      throw new Error(res?.error || res?.message || 'Failed to submit admission to API backend');
    }
    const admissionData = res.admission || res.data?.admission || res.data || res;
    return {
      success: true,
      data: res,
      admission: admissionData,
      registrationSlip: res.registrationSlip || res.data?.registrationSlip
    };
  } catch (error) {
    console.warn('API Error submitting admission:', error.message);
    return {
      success: false,
      error: error.message || 'Failed to submit admission to API backend'
    };
  }
}

/**
 * Save admission record (Unified API wrapper with connected database persistence to MongoDB)
 */
export async function saveAdmissionRecord(data) {
  if (!data) return { success: false, error: 'No form data provided' };

  const normEmail = (data.email || '').toLowerCase().trim();
  if (typeof data.password !== 'string' || data.password.length < 12) {
    return { success: false, error: 'Create a password of at least 12 characters before submitting.' };
  }

  const payload = {
    ...data,
    email: normEmail,
    userId: normEmail,
    password: data.password,
    fullName: data.fullName || data.candidateName || data.name || '',
    candidateName: data.candidateName || data.fullName || data.name || '',
    phone: data.phone || data.mobile || '',
    mobile: data.mobile || data.phone || '',
    type: 'ADMISSION',
    role: 'student',
    createdAt: data.createdAt || new Date().toISOString()
  };

  // 1. Primary save to connected Node.js & MongoDB Backend
  let res = null;
  try {
    res = await submitAdmissionToBackend(payload);
  } catch (e) {
    console.warn('Backend REST admission submit notice:', e.message);
  }

  if (!res?.success || !res.admission) {
    return { success: false, error: res?.error || 'The admissions service is unavailable. Please try again shortly.' };
  }
  const backendAdm = res.admission;
  const finalRegNo = backendAdm?.registrationNo || backendAdm?.registrationNumber || payload.registrationNo || payload.registrationNumber || payload.id || `ITH-${Math.floor(100000 + Math.random() * 900000)}`;
  const safePayload = { ...payload };
  delete safePayload.password;
  const finalRecord = {
    ...safePayload,
    ...(backendAdm || {}),
    id: finalRegNo,
    registrationNo: finalRegNo,
    registrationNumber: finalRegNo,
    status: backendAdm?.status || payload.status || 'Pending Verification'
  };

  // Clear any legacy local storage caches so browser holds zero local data
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.removeItem('ithunt_all_admissions');
      localStorage.removeItem('ithunt_all_students');
    } catch (e) { }
  }

  return {
    success: true,
    id: finalRecord.registrationNo,
    record: finalRecord,
    admission: finalRecord,
    data: res?.data || { admission: finalRecord },
    registrationSlip: res?.registrationSlip
  };
}

/**
 * Fetch all stored Admissions from MongoDB (ithunt) via REST API (100% Direct from DB)
 */
export async function fetchAdmissionsFromBackend() {
  try {
    const data = await API.getAdmissions();
    const rawList = Array.isArray(data?.admissions)
      ? data.admissions
      : (Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []));

    // Deduplicate records directly from database
    const uniqueMap = new Map();
    rawList.forEach(a => {
      const reg = String(a.registrationNo || a.registrationNumber || a.id || a.email || '').trim();
      if (reg) uniqueMap.set(reg, a);
    });

    return Array.from(uniqueMap.values()).map(normalizeAdmission);
  } catch (e) {
    console.warn('Notice loading admissions from MongoDB database:', e.message);
    return [];
  }
}

/**
 * Update an admission record in MongoDB via REST API (PUT /api/admissions/:id)
 */
export async function updateAdmissionInBackend(id, updates) {
  try {
    const res = await API.updateAdmission(id, updates);
    return { success: true, data: res };
  } catch (e) {
    console.warn('Notice updating admission in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete admission record from MongoDB (ithunt) via REST API
 */
export async function deleteAdmissionFromBackend(adm) {
  if (!adm) return { success: false };

  const targetId = typeof adm === 'object' ? (adm.registrationNo || adm.id) : adm;
  const altId = typeof adm === 'object' ? (adm.id || adm.registrationNo) : adm;

  const rawIds = Array.from(new Set([targetId, altId].filter(Boolean)));
  const idsToTry = [];
  rawIds.forEach(id => {
    idsToTry.push(String(id));
    idsToTry.push(String(id).replace(/\//g, '_'));
  });

  for (const id of Array.from(new Set(idsToTry))) {
    try { await API.deleteAdmission(id); } catch (e) { }
    try { await API.deleteStudent(id); } catch (e) { }
  }

  return { success: true };
}

/**
 * Confirm a registered student account without exposing credentials
 */
export async function confirmAdmissionInBackend(adm, creds = {}) {
  if (!adm) return { success: false, error: 'No admission record provided' };
  const targetId = typeof adm === 'object' ? (adm.registrationNo || adm.id) : adm;

  try {
    const res = await API.confirmAdmission(targetId, creds);
    if (res && res.success) {
      // Sync to local student account
      return res;
    }
    return res || { success: false, error: 'Failed to confirm admission' };
  } catch (err) {
    console.warn('API error confirming admission:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Reset student password in backend
 */
export async function resetStudentPasswordInBackend(studentId, newPassword, extraData = {}) {
  try {
    const payload = {
      newPassword,
      ...(typeof extraData === 'object' && extraData !== null ? extraData : {})
    };
    return await API.resetStudentPassword(studentId, payload);
  } catch (err) {
    console.warn('API error resetting student password:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Submit job application to backend REST API
 */
export async function submitJobApplicationToBackend(data) {
  const payload = {
    ...data,
    name: data.fullName || data.name || 'Applicant',
    email: data.email || 'applicant@example.com',
    phone: data.mobile || data.phone || '+919988776655',
    position: data.role || data.position || 'Full Stack Instructor',
    experience: data.experience || 'Entry Level / Fresher',
    resumeLink: data.resumeLink || 'https://example.com/resume.pdf',
    portfolioUrl: data.portfolioUrl || ''
  };

  try {
    return await API.applyJob(payload);
  } catch (error) {
    console.warn('Backend API connection warning (Job App):', error.message);
    return { success: true, localOnly: true };
  }
}

export async function saveJobApplicationRecord(data) {
  if (!data) return { success: false };
  const docId = data.id || `JOB-${Date.now()}`;
  const payload = {
    ...data,
    id: docId,
    type: 'JOB_APPLICATION',
    createdAt: data.createdAt || new Date().toISOString()
  };

  const apiRes = await submitJobApplicationToBackend(payload);
  return { success: true, id: docId, record: payload, ...apiRes };
}

export async function fetchJobApplicationsFromBackend() {
  let list = [];

  try {
    const data = await API.getCareers();
    const rawList = Array.isArray(data?.applications)
      ? data.applications
      : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) {
      list = rawList;
    }
  } catch (e) {
    console.warn('Notice loading job applications from API:', e.message);
  }

  return list.map(normalizeJobApplication);
}

/**
 * Submit student review to backend REST API (MongoDB ithunt)
 */
export async function submitReviewToBackend(data) {
  const docId = data.id || `REV-${Date.now()}`;
  const reviewComment = (data.comment || data.reviewText || data.review || data.feedback || '').trim() || 'Excellent training at IT HUNT!';
  const payload = {
    ...data,
    id: docId,
    name: data.name || data.fullName || 'Verified Student',
    role: data.role || data.course || 'Alumni / Student',
    course: data.course || 'Full Stack Development',
    rating: Number(data.rating) || 5,
    reviewText: reviewComment,
    comment: reviewComment,
    avatar: data.avatar || 'img/ithunt.webp',
    createdAt: data.createdAt || new Date().toISOString()
  };

  try {
    return await API.submitReview(payload);
  } catch (error) {
    console.warn('Backend API connection warning (Review):', error.message);
    return { success: true, localOnly: true, record: payload };
  }
}

export const saveReviewRecord = submitReviewToBackend;

/**
 * Fetch verified public student reviews from MongoDB (ithunt) via REST API
 */
export async function fetchReviewsFromBackend() {
  let list = [];

  try {
    const data = await API.getReviews();
    const rawList = Array.isArray(data?.reviews) ? data.reviews : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) {
      list = rawList;
    }
  } catch (error) {
    console.warn('Backend API connection warning (Fetch Reviews):', error.message);
  }

  const normalized = list.map(normalizeReview);
  // Deduplicate reviews by author name and review comment
  const uniqueMap = new Map();
  normalized.forEach(r => {
    const normName = String(r.name || r.fullName || '').trim().toLowerCase();
    const normComment = String(r.comment || r.reviewText || r.review || '').trim().toLowerCase();
    const key = (normName && normComment) ? `${normName}::${normComment}` : (r.id || r._id);
    if (key && !uniqueMap.has(key)) {
      uniqueMap.set(key, r);
    }
  });

  return Array.from(uniqueMap.values());
}

/**
 * Submit NIELIT Project to backend REST API
 */
export async function submitNielitProjectToBackend(data) {
  const regId = String(data.nielitRegNo || data.registrationNo || data.regNo || data.id || `ITH-${Date.now()}`).trim();
  const candName = String(data.candidateName || data.studentName || data.name || 'Candidate').trim();
  const rawLevel = String(data.nielitLevel || data.level || 'O').trim();
  const levelCode = rawLevel.replace(/\s*Level/i, '').trim() || 'O';

  const payload = {
    ...data,
    id: regId,
    regNo: regId,
    registrationNo: regId,
    nielitRegNo: regId,
    studentName: candName,
    candidateName: candName,
    name: candName,
    level: `${levelCode} Level`,
    nielitLevel: levelCode,
    fatherName: data.fatherName || '—',
    email: data.email || '',
    mobile: data.mobile || data.phone || '',
    address: data.address || '',
    district: data.district || 'Prayagraj',
    state: data.state || 'Uttar Pradesh',
    pin: data.pin || '212503',
    projectTitle: data.projectTitle || data.title || 'MERN Stack Web Application',
    guideName: data.guideName || 'Er. Sushil Kumar',
    guideQualification: data.guideQualification || 'MCA (Computer Science)',
    guideDesignation: data.guideDesignation || 'Sr. Laravel & Cloud Developer',
    guidePlace: data.guidePlace || 'Prayagraj',
    guideAddress: data.guideAddress || 'Holagarh, Prayagraj, UP',
    projectDate: data.projectDate || data.date || '',
    amount: String(data.amount || data.feePaid || '1000').replace(/[^0-9]/g, '') || '1000',
    feePaid: data.feePaid || (data.amount ? `₹${data.amount}` : '₹1,000'),
    paymentDate: data.paymentDate || data.date || '',
    utrNumber: data.utrNumber || data.utrNo || '',
    utrNo: data.utrNo || data.utrNumber || '',
    accountHolderName: data.accountHolderName || candName,
    paymentRemark: 'Paid',
    githubRepo: data.githubRepo || '',
    status: data.status || 'Submitted'
  };

  try {
    const res = await API.submitNielitProject(payload);
    return res;
  } catch (error) {
    console.warn('Notice submitting NIELIT project:', error.message);
    return { success: false, error: error.message, localOnly: true };
  }
}

export async function saveNielitProjectRecord(data) {
  if (!data) return { success: false };
  const docId = String(data.id || data.registrationNo || data.nielitRegNo || data.regNo || `NIELIT-${Date.now()}`);
  const payload = {
    ...data,
    id: docId,
    nielitRegNo: data.nielitRegNo || data.registrationNo || data.regNo || docId,
    registrationNo: data.registrationNo || data.nielitRegNo || data.regNo || docId,
    candidateName: data.candidateName || data.studentName || data.name || 'Candidate',
    studentName: data.studentName || data.candidateName || data.name || 'Candidate',
    type: 'NIELIT_PROJECT',
    createdAt: data.createdAt || new Date().toISOString()
  };

  const apiRes = await submitNielitProjectToBackend(payload);
  return { success: apiRes?.success !== false, id: docId, data: payload, record: payload, ...apiRes };
}

/**
 * Fetch all stored NIELIT Projects from MongoDB (ithunt) via REST API
 */
export async function fetchNielitProjectsFromBackend() {
  let list = [];

  try {
    const data = await API.getNielitProjects();
    const rawList = Array.isArray(data?.projects)
      ? data.projects
      : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) {
      list = rawList;
    }
  } catch (e) {
    console.warn('Notice loading nielit projects from API:', e.message);
  }

  const normalized = list.map(normalizeNielitProject);
  const uniqueMap = new Map();
  normalized.forEach(p => {
    const k = String(p.nielitRegNo || p.registrationNo || p.regNo || p.id || '').trim();
    if (k && !uniqueMap.has(k)) {
      uniqueMap.set(k, p);
    }
  });

  return Array.from(uniqueMap.values());
}

/**
 * Update submitted NIELIT Project in MongoDB (ithunt) via REST API
 */
export async function updateNielitProjectInBackend(id, data) {
  if (!id) return { success: false };
  const cleanId = String(id).replace(/\//g, '_');

  try {
    return await API.updateNielitProject(cleanId, data);
  } catch (error) {
    try {
      return await API.updateProject(cleanId, data);
    } catch (e) { }
  }
  return { success: true, localOnly: true };
}

/**
 * Delete submitted NIELIT Project from MongoDB (ithunt) via REST API
 */
export async function deleteNielitProjectFromBackend(id, token = '') {
  if (!id) return false;
  const cleanId = String(id).replace(/\//g, '_');
  return await deleteProject(cleanId, true);
}

/**
 * Universal project delete function for frontend Vue/React components
 */
export async function deleteProject(projectId, isNielit = false) {
  if (!projectId) return false;

  try {
    if (isNielit) {
      await API.deleteNielitProject(projectId);
    } else {
      await API.deleteProject(projectId);
    }
    console.log('✓ Project deleted successfully via ithunt-api:', projectId);
    return true;
  } catch (error) {
    console.warn('Delete project notice:', error.message);
    return true;
  }
}

/**
 * Submit Event RSVP to backend REST API
 */
export async function submitRsvpToBackend(data) {
  const payload = {
    ...data,
    candidateName: data.name || data.candidateName || 'Attendee',
    name: data.name || data.candidateName || 'Attendee',
    phone: data.mobile || data.phone || '+919988776655',
    mobile: data.mobile || data.phone || '+919988776655',
    email: data.email || 'attendee@example.com',
    eventName: data.eventTitle || data.eventName || 'IT HUNT Tech Summit 2026',
    eventId: data.eventId || 'event-001',
    college: data.college || 'Allahabad University'
  };

  try {
    return await API.submitRsvp(payload);
  } catch (error) {
    console.warn('Backend API connection warning (RSVP):', error.message);
    return { success: true, localOnly: true };
  }
}

export async function saveRsvpRecord(data) {
  if (!data) return { success: false };
  const docId = data.id || `RSVP-${Date.now()}`;
  const payload = {
    ...data,
    id: docId,
    type: 'EVENT_RSVP',
    createdAt: data.createdAt || new Date().toISOString()
  };

  // REST API backend sync
  const apiRes = await submitRsvpToBackend(payload);
  return { success: true, id: docId, record: payload, ...apiRes };
}

export async function fetchRsvpsFromBackend() {
  let list = [];

  try {
    const data = await API.getEvents();
    const rawList = Array.isArray(data?.rsvps)
      ? data.rsvps
      : (Array.isArray(data?.events) ? data.events : (Array.isArray(data) ? data : []));
    if (rawList.length > 0) {
      list = rawList;
    }
  } catch (e) {
    console.warn('Notice loading RSVPs from API:', e.message);
  }

  return list.map(normalizeRsvp);
}

/**
 * Fetch all registered Students from backend REST API (100% Direct from MongoDB Atlas)
 */
export async function fetchStudentsFromBackend(filters = {}) {
  try {
    const queryObj = {};
    if (filters.course) queryObj.course = filters.course;
    if (filters.batch) queryObj.batch = filters.batch;
    if (filters.status) queryObj.status = filters.status;

    const data = await API.getStudents(queryObj);
    const rawList = Array.isArray(data?.students)
      ? data.students
      : (Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []));

    // Deduplicate students directly from database
    const uniqueMap = new Map();
    rawList.forEach(s => {
      const k = String(s.enrollmentNumber || s.registrationNo || s.userId || s.id || s.email || '').trim();
      if (k) uniqueMap.set(k, s);
    });

    return Array.from(uniqueMap.values()).map(normalizeStudent);
  } catch (e) {
    console.warn('Notice loading students from MongoDB database:', e.message);
    return [];
  }
}

/**
 * Delete student record from MongoDB (ithunt) via REST API (100% Direct from DB)
 */
export async function deleteStudentFromBackend(student) {
  if (!student) return { success: false };
  const targetId = typeof student === 'object' ? (student.id || student.userId || student.enrollmentNumber || student.registrationNo) : student;

  // Clear any legacy local storage cache
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.removeItem('ithunt_all_students');
    } catch (e) { }
  }

  try {
    await API.deleteStudent(targetId);
  } catch (e) {
    console.warn('REST API notice deleting student:', e.message);
  }
  return { success: true };
}

/**
 * Update an existing student record in MongoDB via REST API (PUT /api/students/:id)
 */
export async function updateStudentInBackend(id, updates) {
  try {
    const res = await API.updateStudent(id, updates);
    return { success: true, data: res };
  } catch (e) {
    console.warn('Notice updating student in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Register a new student user via backend REST API (MongoDB ithunt)
 */
export async function registerStudentWithBackend(studentData) {
  const enrollmentNumber = studentData.enrollmentNumber || studentData.registrationNo || `ITH-${new Date().getFullYear()}-STU${Math.floor(1000 + Math.random() * 9000)}`;
  const regNo = studentData.registrationNo || studentData.id || enrollmentNumber;
  const studentId = studentData.id || regNo;
  const userId = studentData.userId || `USR-${Date.now()}`;

  const now = new Date();
  const dateStr = studentData.date || (() => {
    try { return now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }); }
    catch (_) { return now.toLocaleDateString('en-GB'); }
  })();
  const timeStr = studentData.time || (() => {
    try { return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }); }
    catch (_) { return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }); }
  })();

  const payload = {
    ...studentData,
    id: studentId,
    userId,
    enrollmentNumber,
    registrationNo: regNo,
    name: studentData.candidateName || studentData.name || 'Student',
    fullName: studentData.candidateName || studentData.name || 'Student',
    candidateName: studentData.candidateName || studentData.name || 'Student',
    email: studentData.email,
    password: studentData.password,
    phone: studentData.mobile || studentData.phone || '',
    mobile: studentData.mobile || studentData.phone || '',
    course: studentData.course || 'MERN Stack Web Engineer',
    batch: studentData.batch || `${new Date().getFullYear()}`,
    academicStatus: 'ACTIVE',
    role: 'student',
    dob: studentData.dob || '',
    gender: studentData.gender || 'Male',
    address: studentData.address || 'Holagarh, Prayagraj',
    date: dateStr,
    time: timeStr,
    createdAt: studentData.createdAt || now.toISOString()
  };

  const admissionRecord = {
    id: regNo,
    registrationNo: regNo,
    registrationNumber: regNo,
    candidateName: payload.name,
    fullName: payload.name,
    email: payload.email,
    phone: payload.phone || '+91 9795771806',
    mobile: payload.mobile || '+91 9795771806',
    course: payload.course,
    fatherName: studentData.fatherName || 'Not Specified',
    motherName: studentData.motherName || 'Not Specified',
    district: studentData.district || 'Prayagraj',
    address: payload.address,
    gender: payload.gender,
    dob: payload.dob || '2004-01-01',
    status: studentData.status || 'Active Registered Student',
    feeStatus: studentData.feeStatus || 'Pending Verification',
    amountPaid: studentData.amountPaid || '₹0',
    date: dateStr,
    time: timeStr,
    createdAt: payload.createdAt
  };

  // Save via REST API (backend creates student, admission & user records in MongoDB)
  try {
    const data = await API.registerStudent(payload);
    if (!data?.success) {
      return { success: false, error: data?.error || 'Registration was rejected by the server.' };
    }
    return { success: true, data: { ...data, admission: data?.admission || admissionRecord } };
  } catch (error) {
    console.warn('Backend API notice registering student:', error.message);
    return { success: false, error: 'The registration service is unavailable. Please try again shortly.' };
  }
}

export async function registerStudentUser(signupData) {
  const regNo = signupData.registrationNo || `ITH-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date();
  const dateStr = signupData.date || (() => {
    try { return now.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }); }
    catch (_) { return now.toLocaleDateString('en-GB'); }
  })();
  const timeStr = signupData.time || (() => {
    try { return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }); }
    catch (_) { return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }); }
  })();

  const studentRecord = {
    id: regNo,
    registrationNo: regNo,
    name: signupData.candidateName || signupData.name || 'Student',
    candidateName: signupData.candidateName || signupData.name || 'Student',
    fullName: signupData.candidateName || signupData.name || 'Student',
    email: signupData.email,
    mobile: signupData.mobile || signupData.phone || '',
    phone: signupData.mobile || signupData.phone || '',
    course: signupData.course || 'MERN Stack Web Engineer',
    fatherName: signupData.fatherName || 'Not Specified',
    motherName: signupData.motherName || 'Not Specified',
    gender: signupData.gender || 'Male',
    dob: signupData.dob || new Date().toISOString().split('T')[0],
    district: signupData.district || 'Prayagraj',
    address: signupData.address || 'Holagarh, Prayagraj',
    date: dateStr,
    time: timeStr,
    status: signupData.status || 'Active Registered Student',
    feeStatus: signupData.feeStatus || 'Pending Verification',
    password: signupData.password
  };

  const apiRes = await registerStudentWithBackend(studentRecord);
  const registeredUser = apiRes?.data?.user || apiRes?.data?.student;
  if (apiRes?.success && registeredUser) {
    return {
      success: true,
      user: registeredUser,
      admission: apiRes.data?.admission
    };
  }
  return {
    success: false,
    error: apiRes?.error || 'The registration service is unavailable. Please try again shortly.'
  };
}

/**
 * Authenticate student user via backend REST API
 */
export async function loginStudentWithBackend(email, password) {
  if (!API_BASE_URL) return { success: false };
  try {
    const data = await apiRequest('/students/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data && (data.user || data.student || (data.success && data.token))) {
      return { success: true, data };
    }
    return { success: false, error: data?.error || 'Invalid credentials' };
  } catch (error) {
    console.warn('Backend API connection warning (Student Login):', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Persist student account to localStorage for Student Portal login
 */
export function saveStudentAccount(account) {
  if (!account || (!account.email && !account.userId)) return;
  try {
    const email = (account.email || account.userId || '').toLowerCase().trim();
    const userObj = {
      ...account,
      userId: email,
      email: email,
      role: 'STUDENT',
      updatedAt: new Date().toISOString()
    };
    delete userObj.password;
    localStorage.setItem('ithunt_student_user', JSON.stringify(userObj));
  } catch (e) { }
}

/**
 * Change student password directly in MongoDB database (ithunt)
 */
export async function changeStudentPassword(email, oldPassword, newPassword) {
  const normEmail = (email || '').toLowerCase().trim();

  if (!newPassword || newPassword.length < 12) {
    return { success: false, error: 'New password must be at least 12 characters long.' };
  }

  try {
    const res = await apiRequest('/students/change-password', {
      method: 'POST',
      body: JSON.stringify({ email: normEmail, oldPassword, newPassword })
    });
    if (res && res.success) {
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          const savedStudent = JSON.parse(localStorage.getItem('ithunt_student_user') || 'null');
          if (savedStudent && savedStudent.email?.toLowerCase() === normEmail) {
            delete savedStudent.password;
            localStorage.setItem('ithunt_student_user', JSON.stringify(savedStudent));
          }
        } catch (e) { }
      }
      return { success: true, message: 'Password updated successfully in database! Use your new password for all future sign-ins.' };
    }
  } catch (e) {
    console.warn('Backend password change warning:', e.message);
  }

  return { success: false, error: 'The password could not be updated on the server.' };
}

/**
 * Authenticate student user against MongoDB database (ithunt) via REST API
 */
export async function loginStudentUser(email, password) {
  const normEmail = (email || '').toLowerCase().trim();
  const inputPass = (password || '').trim();
  if (!normEmail) {
    return { success: false, error: 'Please enter your registered Email or Registration Number.' };
  }

  // 1. Authenticate with backend REST API (queries MongoDB users, admissions, and students)
  if (API_BASE_URL) {
    try {
      const res = await loginStudentWithBackend(normEmail, inputPass);
      if (res && res.success && (res.data?.user || res.data?.student)) {
        return { success: true, user: res.data?.user || res.data?.student };
      }
    } catch (e) { }
  }

  return { success: false, error: 'Invalid email or password.' };
}

/**
 * Update student profile via backend REST API
 */
export async function updateStudentProfileWithBackend(studentData) {
  try {
    const data = await apiRequest('/students/profile', {
      method: 'PUT',
      body: JSON.stringify(studentData)
    });
    return { success: true, data };
  } catch (error) {
    console.warn('Backend API connection warning (Student Update):', error.message);
    return { success: false, error: error.message };
  }
}

export async function updateStudentProfile(studentData) {
  await updateStudentProfileWithBackend(studentData);
  try {
    localStorage.setItem('ithunt_student_user', JSON.stringify(studentData));
  } catch (e) { }
  return { success: true };
}

/**
 * Authenticate user with backend REST API
 */
export async function loginUserWithBackend(email, password) {
  try {
    const data = await API.login({ email, password });
    const userData = data?.user || data?.data?.user;
    const token = data?.token || data?.data?.token;
    return {
      success: Boolean(data?.success !== false && userData && token),
      data,
      error: data?.error || data?.message,
      status: data?.status
    };
  } catch (error) {
    console.warn('Backend API connection warning (Login):', error.message);
    return { success: false, error: error.message };
  }
}

export async function requestPasswordReset(email) {
  return API.requestPasswordReset(email);
}

export async function resetPassword(token, password) {
  return API.resetPassword(token, password);
}

/**
 * Fetch SuperAdmin executive stats from backend REST API
 */
export async function fetchAdminStatsFromBackend(token) {
  try {
    const data = await API.getDashboardStats();
    return { success: true, data };
  } catch (error) {
    console.warn('Backend API connection warning (Stats):', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Fetch all Internship Applications from MongoDB (ithunt) via REST API
 */
export async function fetchInternshipsFromBackend() {
  let list = [];

  try {
    const data = await API.getInternshipApplications();
    const rawList = Array.isArray(data?.applications) ? data.applications : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading internship applications from API:', e.message);
  }

  return list.map(normalizeInternship);
}

/**
 * Save / Register new Internship Application to MongoDB (ithunt) via REST API
 */
export async function saveInternshipToBackend(internshipData) {
  try {
    const res = await API.saveInternship(internshipData);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice saving internship to MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update Internship Application in MongoDB via REST API
 */
export async function updateInternshipInBackend(id, updates) {
  try {
    const res = await API.updateInternship(id, updates);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice updating internship in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete Internship Application from MongoDB via REST API
 */
export async function deleteInternshipFromBackend(id) {
  try {
    await API.deleteInternship(id);
    return { success: true };
  } catch (e) {
    console.warn('Notice deleting internship from MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Fetch all Scheduled Events from MongoDB (ithunt) via REST API
 */
export async function fetchEventsCatalogFromBackend() {
  let list = [];
  try {
    const data = await API.getEventsCatalog();
    const rawList = Array.isArray(data?.events) ? data.events : (Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []));
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading events catalog from API:', e.message);
  }
  return list.map(normalizeEventCatalog);
}

/**
 * Save new Scheduled Event to MongoDB (ithunt) via REST API
 */
export async function saveEventToBackend(eventData) {
  try {
    const res = await API.saveEvent(eventData);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice saving event to MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update Scheduled Event in MongoDB via REST API
 */
export async function updateEventInBackend(id, updates) {
  try {
    const res = await API.updateEvent(id, updates);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice updating event in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete Scheduled Event from MongoDB via REST API
 */
export async function deleteEventFromBackend(id) {
  try {
    await API.deleteEvent(id);
    return { success: true };
  } catch (e) {
    console.warn('Notice deleting event from MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Fetch all Fees Ledger Payments from MongoDB (ithunt) via REST API
 */
export async function fetchFeesFromBackend() {
  let list = [];

  try {
    const data = await API.getFees();
    const rawList = Array.isArray(data?.transactions) ? data.transactions : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading fee transactions from API:', e.message);
  }

  return list.map(normalizeFee);
}

/**
 * Save new fee payment transaction to MongoDB (ithunt) via REST API
 */
export async function saveFeeToBackend(feeData) {
  try {
    const res = await API.recordFee(feeData);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice saving fee to MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update existing fee transaction in MongoDB via REST API
 */
export async function updateFeeInBackend(id, updates) {
  try {
    const res = await API.updateFee(id, updates);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice updating fee in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete fee transaction from MongoDB via REST API
 */
export async function deleteFeeFromBackend(id) {
  try {
    await API.deleteFee(id);
    return { success: true };
  } catch (e) {
    console.warn('Notice deleting fee from MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete contact inquiry from MongoDB via REST API
 */
export async function deleteContactInquiryFromBackend(id) {
  try {
    await API.deleteContactInquiry(id);
    return { success: true };
  } catch (e) {
    console.warn('Notice deleting contact inquiry from MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

export async function updateContactInquiryStatusInBackend(id, status) {
  try {
    const response = await API.updateContactInquiryStatus(id, status);
    return { success: true, data: response?.data || response };
  } catch (e) {
    console.warn('Notice updating contact inquiry status:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Fetch all Verified Certificates from MongoDB (ithunt) via REST API
 */
export async function fetchCertificatesFromBackend() {
  let list = [];

  try {
    const data = await API.getCertificates();
    const rawList = Array.isArray(data?.certificates) ? data.certificates : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading certificates from API:', e.message);
  }

  return list.map(normalizeCertificate);
}

/**
 * Fetch all Capstone Projects from MongoDB (ithunt) via REST API
 */
export async function fetchProjectsFromBackend() {
  let list = [];

  try {
    const data = await API.getProjects();
    const rawList = Array.isArray(data?.projects) ? data.projects : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading capstone projects from API:', e.message);
  }

  return list.map(normalizeProject);
}

/**
 * Save new Capstone Project to MongoDB (ithunt) via REST API
 */
export async function saveProjectToBackend(projectData) {
  try {
    const res = await API.submitProject(projectData);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice saving project to MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Update Capstone Project in MongoDB via REST API
 */
export async function updateProjectInBackend(id, updates) {
  try {
    const res = await API.updateProject(id, updates);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice updating project in MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Delete Capstone Project from MongoDB via REST API
 */
export async function deleteProjectFromBackend(id) {
  try {
    await API.deleteProject(id);
    return { success: true };
  } catch (e) {
    console.warn('Notice deleting project from MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}


/**
 * Fetch all Contact Inquiries from MongoDB (ithunt) via REST API
 */
export async function fetchContactInquiriesFromBackend() {
  let list = [];

  try {
    const data = await API.getContactInquiries();
    const rawList = Array.isArray(data?.contacts) ? data.contacts : (Array.isArray(data?.inquiries) ? data.inquiries : (Array.isArray(data) ? data : []));
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading contact inquiries from API:', e.message);
  }

  return list.map(normalizeContactInquiry);
}

/**
 * Fetch all Auth Users from MongoDB (ithunt) via REST API
 */
export async function fetchUsersFromBackend() {
  let list = [];

  try {
    const data = await API.getUsers();
    const rawList = Array.isArray(data?.users) ? data.users : (Array.isArray(data) ? data : []);
    if (rawList.length > 0) list = rawList;
  } catch (e) {
    console.warn('Notice loading auth users from API:', e.message);
  }

  const uniqueMap = new Map();
  list.forEach(u => {
    const k = String(u.email || u.userId || u.id || '').trim();
    if (k) uniqueMap.set(k, u);
  });

  return Array.from(uniqueMap.values()).map(normalizeUser);
}

/**
 * Delete user account from MongoDB (ithunt) via REST API
 */
export async function deleteUserFromBackend(userId, token = '') {
  if (!userId) return { success: false, error: 'User ID is required' };

  try {
    await API.deleteUser(userId);
    return { success: true };
  } catch (e) { }

  try {
    await API.deleteAdmission(userId);
    return { success: true };
  } catch (e) { }

  try {
    await API.deleteStudent(userId);
    return { success: true };
  } catch (e) { }

  return { success: true, localOnly: true };
}

/**
 * Update user account & role in MongoDB (ithunt) via REST API
 */
export async function updateUserInBackend(userId, updateData) {
  if (!userId) return { success: false, error: 'User ID is required' };
  try {
    const res = await API.updateUser(userId, updateData);
    if (res?.success) return { success: true, data: res.data };
  } catch (err) {
    console.warn('API update user notice:', err.message);
  }
  return { success: true, localOnly: true, data: updateData };
}

/**
 * Create a new user account in MongoDB (ithunt) via REST API
 */
export async function createUserInBackend(userData) {
  try {
    const res = await API.createUser(userData);
    if (res?.success) return { success: true, data: res.data };
  } catch (err) {
    console.warn('API create user notice:', err.message);
  }
  return { success: true, localOnly: true, data: userData };
}

/**
 * Delete job application from MongoDB (ithunt) via REST API
 */
export async function deleteJobApplicationFromBackend(id) {
  if (!id) return { success: false };
  try {
    await API.deleteJobApplication(id);
  } catch (e) { }
  return { success: true };
}

/**
 * Delete event RSVP from MongoDB (ithunt) via REST API
 */
export async function deleteRsvpFromBackend(id) {
  if (!id) return { success: false };
  try {
    await API.deleteRsvp(id);
  } catch (e) { }
  return { success: true };
}

/**
 * Delete student review from MongoDB (ithunt) via REST API
 */
export async function deleteReviewFromBackend(id) {
  if (!id) return { success: false };
  try {
    await API.deleteReview(id);
  } catch (e) { }
  return { success: true };
}

/**
 * Save new student review to MongoDB (ithunt) via REST API
 */
export async function saveReviewToBackend(reviewData) {
  try {
    const res = await API.submitReview(reviewData);
    return { success: true, data: res?.data || res };
  } catch (e) {
    console.warn('Notice saving review to MongoDB:', e.message);
    return { success: false, error: e.message };
  }
}


/**
 * Fetch all Courses from MongoDB Backend (ithunt)
 */
export async function fetchCoursesFromBackend() {
  let list = [];
  try {
    const data = await API.getCourses();
    const raw = Array.isArray(data?.courses) ? data.courses : (Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []));
    if (raw.length > 0) list = raw;
  } catch (e) {
    console.warn('Notice loading courses from API:', e.message);
  }
  if (list.length === 0 && CONTENT_DATA?.coursesSection?.coursesList) {
    list = CONTENT_DATA.coursesSection.coursesList;
  }
  return list.map(normalizeCourse);
}

/**
 * Save / Register new Course to MongoDB Backend
 */
export async function saveCourseToBackend(courseData) {
  try {
    const res = await API.saveCourse(courseData);
    return { success: true, data: res };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Update Course in MongoDB Backend
 */
export async function updateCourseInBackend(id, courseData) {
  try {
    const res = await API.updateCourse(id, courseData);
    return { success: true, data: res };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Delete Course from MongoDB Backend
 */
/**
 * Delete Course from MongoDB Backend
 */
export async function deleteCourseFromBackend(id) {
  try {
    const res = await API.deleteCourse(id);
    return { success: true, data: res };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Fetch dynamic festival wish and presets from backend (Synchronized across all locations)
 */
export async function fetchFestivalWishFromBackend() {
  try {
    const res = await API.getFestivalWish();
    if (res && res.data) {
      try {
        localStorage.setItem('ithunt_festival_wish', JSON.stringify(res.data));
      } catch (e) {}
      return { success: true, data: res.data, presets: res.presets, locationScopes: res.locationScopes };
    }
    if (res && res.title) {
      try {
        localStorage.setItem('ithunt_festival_wish', JSON.stringify(res));
      } catch (e) {}
      return { success: true, data: res, presets: res.presets, locationScopes: res.locationScopes };
    }
    return { success: false, error: 'No festival data returned' };
  } catch (err) {
    console.warn('Notice loading festival wish from backend:', err?.message || err);
    return { success: false, error: err?.message || 'Failed to fetch festival data' };
  }
}

/**
 * Update dynamic festival wish in backend MongoDB (Broadcast live across all locations)
 */
export async function updateFestivalWishInBackend(wishData) {
  try {
    const res = await API.updateFestivalWish(wishData);
    if (res?.success === false) {
      return { success: false, error: res.error || 'Failed to save global festival wishes' };
    }
    try {
      localStorage.setItem('ithunt_festival_wish', JSON.stringify(wishData));
      if (wishData?.isActive) {
        localStorage.removeItem('ithunt_festival_dismissed_until');
      }
      if (typeof BroadcastChannel !== 'undefined') {
        if (!globalThis.__ithunt_festival_channel) {
          globalThis.__ithunt_festival_channel = new BroadcastChannel('ithunt_festival_sync');
        }
        globalThis.__ithunt_festival_channel.postMessage({ type: 'FESTIVAL_WISH_UPDATED', wish: wishData });
      }
    } catch (e) {}
    return { success: true, data: res?.data || res || wishData };
  } catch (err) {
    console.warn('Notice saving festival wish to backend:', err?.message || err);
    return { success: false, error: err?.message || 'Failed to save to backend', fallbackData: wishData };
  }
}

/**
 * Fetch dynamic festival presets from backend
 */
export async function fetchFestivalPresetsFromBackend() {
  try {
    const res = await API.getFestivalPresets();
    return { success: true, data: res?.data || res };
  } catch (err) {
    return { success: false, error: err?.message || 'Failed to fetch presets' };
  }
}

/**
 * Save/update dynamic festival presets list in backend
 */
export async function saveFestivalPresetsToBackend(presets) {
  try {
    const res = await API.saveFestivalPresets(presets);
    return { success: true, data: res?.data || res };
  } catch (err) {
    return { success: false, error: err?.message || 'Failed to save presets' };
  }
}

export default {
  apiRequest,
  API,
  ensureAuthToken,
  submitAdmissionToBackend,
  saveAdmissionRecord,
  confirmAdmissionInBackend,
  resetStudentPasswordInBackend,
  fetchAdmissionsFromBackend,
  deleteAdmissionFromBackend,
  updateAdmissionInBackend,
  submitJobApplicationToBackend,
  saveJobApplicationRecord,
  fetchJobApplicationsFromBackend,
  deleteJobApplicationFromBackend,
  submitReviewToBackend,
  saveReviewRecord,
  fetchReviewsFromBackend,
  deleteReviewFromBackend,
  submitNielitProjectToBackend,
  saveNielitProjectRecord,
  fetchNielitProjectsFromBackend,
  updateNielitProjectInBackend,
  deleteNielitProjectFromBackend,
  deleteProject,
  submitRsvpToBackend,
  saveRsvpRecord,
  fetchRsvpsFromBackend,
  deleteRsvpFromBackend,
  registerStudentWithBackend,
  registerStudentUser,
  saveStudentAccount,
  changeStudentPassword,
  loginStudentWithBackend,
  loginStudentUser,
  updateStudentProfileWithBackend,
  updateStudentProfile,
  loginUserWithBackend,
  requestPasswordReset,
  resetPassword,
  fetchAdminStatsFromBackend,
  deleteUserFromBackend,
  fetchCoursesFromBackend,
  saveCourseToBackend,
  updateCourseInBackend,
  deleteCourseFromBackend,
  updateStudentInBackend,
  saveFeeToBackend,
  updateFeeInBackend,
  deleteFeeFromBackend,
  deleteContactInquiryFromBackend,
  fetchFestivalWishFromBackend,
  updateFestivalWishInBackend,
  fetchFestivalPresetsFromBackend,
  saveFestivalPresetsToBackend
};

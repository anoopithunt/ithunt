const AUTH_SESSION_KEY = 'ithunt.auth-session';

async function postJson(path, data) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const result = await response.json();
  if (!response.ok || result.success === false) {
    throw new Error(result.message || result.error || `Request failed (${response.status})`);
  }

  return result;
}

export function signIn(credentials) {
  return postJson('/api/auth/login', credentials);
}

export function signUpStudent(details) {
  return postJson('/api/students/register', details);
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

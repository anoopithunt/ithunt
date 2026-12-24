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

export async function saveNielitProject(data) {
  const response = await fetch('/api/nielit-projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    throw new Error(`NIELIT submission failed (${response.status})`);
  }

  return response.json();
}

let currentToken = '';

const outputEl = document.getElementById('output');
const authStatusEl = document.getElementById('authStatus');
const healthBadgeEl = document.getElementById('healthBadge');

function showResult(label, status, data) {
  outputEl.textContent = `${label} -> HTTP ${status}\n\n${JSON.stringify(data, null, 2)}`;
}

async function callApi(method, path, body = null) {
  const headers = {};
  if (currentToken) headers['Authorization'] = `Bearer ${currentToken}`;
  if (body) headers['Content-Type'] = 'application/json';

  const res = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  showResult(`${method} ${path}`, res.status, data);
  return { status: res.status, data };
}

fetch('/health')
  .then((r) => r.json())
  .then((d) => {
    healthBadgeEl.textContent = `Server: ${d.status.toUpperCase()}`;
  })
  .catch(() => {
    healthBadgeEl.textContent = 'Server: OFFLINE';
  });

document.getElementById('loginBtn').addEventListener('click', async () => {
  const email = document.getElementById('accountSelect').value;
  const { status, data } = await callApi('POST', '/api/auth/login', {
    email,
    password: 'Password123!',
  });
  if (status === 200 && data.token) {
    currentToken = data.token;
    authStatusEl.textContent = `Signed in as ${data.user.name} (${data.user.role})`;
  }
});

document.getElementById('btnStatus').addEventListener('click', () => callApi('GET', '/api/verification/status'));
document.getElementById('btnPending').addEventListener('click', () => callApi('GET', '/api/verification/pending'));
document.getElementById('btnSummary').addEventListener('click', () => callApi('GET', '/api/admin/dashboard/summary'));
document.getElementById('btnAdmins').addEventListener('click', () => callApi('GET', '/api/super-admin/admins'));
document.getElementById('btnAudit').addEventListener('click', () => callApi('GET', '/api/admin/audit-logs'));


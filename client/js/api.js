const API_BASE = 'http://localhost:5000/api';

function login(email, role) {
  return fetch(API_BASE + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, role, password: 'password123' })
  }).then(res => {
    if (!res.ok) throw new Error('Login failed');
    return res.json();
  }).then(user => {
    localStorage.setItem('cams_user', JSON.stringify(user));
    return user;
  });
}

function logout() {
  localStorage.removeItem('cams_user');
  window.location.href = 'login.html';
}

function getCurrentUser() {
  let user = localStorage.getItem('cams_user');
  
  // Clear broken state from previous iteration
  if (user && JSON.parse(user).id === 5) {
    localStorage.removeItem('cams_user');
    user = null;
  }
  
  if (!user) {
    user = JSON.stringify({
      id: 2,
      name: 'Standard User',
      email: 'user@cams.com',
      role: 'User',
      department: 'Engineering'
    });
    localStorage.setItem('cams_user', user);
  }
  
  return JSON.parse(user);
}

async function fetchApi(endpoint, options = {}) {
  try {
    const res = await fetch(API_BASE + endpoint, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API Error');
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

async function fetchEmployee(empId) {
  return fetchApi('/employees/' + empId);
}

async function getAllRequests() {
  const user = getCurrentUser();
  return fetchApi('/all-requests?userId=' + user.id + '&role=' + user.role);
}

async function fetchRequestsByType(type) {
  return fetchApi('/requests/' + type + '/all');
}

async function getRequestDetails(type, id) {
  return fetchApi('/requests/' + type + '/' + id);
}

async function submitRequest(type, data) {
  const user = getCurrentUser();
  data.user_id = user.id;
  return fetchApi('/requests/' + type, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

async function reviewRequest(type, id, action, comments) {
  const user = getCurrentUser();
  return fetchApi('/requests/' + type + '/' + id + '/review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      reviewer_id: user.id,
      reviewer_role: user.role,
      action,
      comments
    })
  });
}

const API_BASE = '/api';

// --- Global Utilities ---

// Toast Notifications Helper
function showToast(message, type = 'success') {
  let toastEl = document.getElementById('customToast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'customToast';
    toastEl.className = 'custom-toast p-3 text-white';
    document.body.appendChild(toastEl);
  }
  
  if (type === 'success') {
    toastEl.style.backgroundColor = '#10b981'; // Green
  } else if (type === 'danger') {
    toastEl.style.backgroundColor = '#ef4444'; // Red
  } else if (type === 'warning') {
    toastEl.style.backgroundColor = '#f59e0b'; // Orange
  } else {
    toastEl.style.backgroundColor = '#6366f1'; // Violet
  }
  
  toastEl.innerHTML = `
    <div class="d-flex justify-content-between align-items-center">
      <div class="fw-bold"><i class="bi bi-info-circle-fill me-2"></i> ${message}</div>
      <button type="button" class="btn-close btn-close-white ms-3" onclick="this.parentElement.parentElement.style.display='none'"></button>
    </div>
  `;
  toastEl.style.display = 'block';
  setTimeout(() => {
    toastEl.style.display = 'none';
  }, 4000);
}

// Local Storage helpers
function saveAuth(user, token) {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('token', token);
}

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  showToast('Logged out successfully. Redirecting...', 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1000);
}

// Generate Headers for Fetch Requests
function getHeaders() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
}

// Get Query parameters by Name
function getQueryParam(name) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(name);
}

// --- Auth Router Protection ---
function protectPage() {
  const user = getUser();
  const token = getToken();
  const path = window.location.pathname;
  
  // Pages requiring authentication
  const protectedPages = [
    'dashboard.html',
    'courses.html',
    'course-detail.html',
    'quiz.html',
    'profile.html'
  ];
  
  const isProtected = protectedPages.some(page => path.includes(page));
  
  if (isProtected && (!user || !token)) {
    window.location.href = 'index.html';
  }
}

// Update Nav bar based on login state
function updateNavbar() {
  const user = getUser();
  const navContainer = document.getElementById('navbarLinks');
  if (!navContainer) return;

  if (user) {
    navContainer.innerHTML = `
      <ul class="navbar-nav ms-auto align-items-center">
        <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="about.html">About Us</a></li>
        <li class="nav-item"><a class="nav-link" href="contact.html">Contact</a></li>
        <li class="nav-item"><a class="nav-link" href="courses.html">Courses</a></li>
        <li class="nav-item"><a class="nav-link" href="dashboard.html">Dashboard</a></li>
        <li class="nav-item"><a class="nav-link" href="profile.html"><i class="bi bi-person-circle"></i> Profile</a></li>
        <li class="nav-item ms-2">
          <button onclick="logout()" class="btn btn-outline-danger btn-sm rounded-pill px-3 py-1">Logout</button>
        </li>
      </ul>
    `;
  } else {
    navContainer.innerHTML = `
      <ul class="navbar-nav ms-auto align-items-center">
        <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="about.html">About Us</a></li>
        <li class="nav-item"><a class="nav-link" href="contact.html">Contact</a></li>
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle btn btn-sm btn-outline-light px-3 text-dark text-white rounded-pill" href="#" id="loginDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            Login Portals
          </a>
          <ul class="dropdown-menu dropdown-menu-end mt-2 border-0 shadow" aria-labelledby="loginDropdown">
            <li><a class="dropdown-item" href="login-student.html"><i class="bi bi-mortarboard-fill text-info me-2"></i>Student Login</a></li>
            <li><a class="dropdown-item" href="login-teacher.html"><i class="bi bi-person-badge-fill text-primary me-2"></i>Teacher Login</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="login-admin.html"><i class="bi bi-shield-lock-fill text-danger me-2"></i>Admin Portal</a></li>
          </ul>
        </li>
        <li class="nav-item ms-2">
          <a class="btn btn-premium btn-sm rounded-pill" href="register.html">Register</a>
        </li>
      </ul>
    `;
  }
}

// Format date into human-readable text
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Run protection and navigation rendering when the page loads
document.addEventListener('DOMContentLoaded', () => {
  protectPage();
  updateNavbar();
});

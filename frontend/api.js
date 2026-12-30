const API_BASE = 'http://localhost:5000/api';

function renderNavbar(activeKey) {
  const items = [
    { href: 'index.html', label: 'Dashboard', key: 'home' },
    { href: 'students.html', label: 'Students', key: 'students' },
    { href: 'courses.html', label: 'Courses', key: 'courses' },
    { href: 'attendance.html', label: 'Attendance', key: 'attendance' },
    { href: 'sections.html', label: 'Section', key: 'sections' }
  ];
  const links = items
    .map(i => `<a class="nav-link ${i.key === activeKey ? 'active fw-semibold' : ''}" href="${i.href}">${i.label}</a>`)
    .join('');

  document.getElementById('navbarMount').innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
      <div class="container">
        <a class="navbar-brand" href="index.html">Student Attendance System</a>
        <div class="navbar-nav gap-2">${links}</div>
      </div>
      <div>
    </nav>`;
}

function showAlert(message, type = 'success') {
  document.getElementById('alertMount').innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>`;
}
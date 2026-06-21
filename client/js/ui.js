document.addEventListener('DOMContentLoaded', () => {
  const user = getCurrentUser();
  if (!user && !window.location.pathname.includes('login.html')) return; 
  
  if (user && !window.location.pathname.includes('login.html')) {
    renderNavbar(user);
  }
});

function renderNavbar(user) {
  const isUser = user.role === 'User';
  const navHTML = 
  '<nav class="navbar navbar-expand-lg sticky-top cams-navbar px-3">' +
    '<div class="container-fluid">' +
      '<a class="navbar-brand d-flex align-items-center gap-2 text-white" href="index.html">' +
        '<i class="bi bi-shield-check text-primary fs-3"></i>' +
        '<span class="fw-bold tracking-wider fs-4">CAMS</span>' +
      '</a>' +
      
      '<button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">' +
        '<span class="navbar-toggler-icon"></span>' +
      '</button>' +
      
      '<div class="collapse navbar-collapse" id="navbarNav">' +
        '<ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-4">' +
          '<li class="nav-item">' +
            '<a class="nav-link cams-nav-link" href="index.html">' +
              '<i class="bi bi-house-door me-1"></i> Home' +
            '</a>' +
          '</li>' +
          (isUser ? 
          '<li class="nav-item">' +
            '<a class="nav-link cams-nav-link" href="user-tracking.html">' +
              '<i class="bi bi-list-check me-1"></i> User Requests' +
            '</a>' +
          '</li>' 
          : 
          '<li class="nav-item">' +
            '<a class="nav-link cams-nav-link" href="approval-dashboard.html">' +
              '<i class="bi bi-inbox me-1"></i> Approval Dashboard' +
            '</a>' +
          '</li>'
          ) +
          (!isUser ? 
          '<li class="nav-item">' +
            '<a class="nav-link cams-nav-link" href="analytics.html">' +
              '<i class="bi bi-bar-chart me-1"></i> Analytics' +
            '</a>' +
          '</li>' +
          '<li class="nav-item">' +
            '<a class="nav-link cams-nav-link" href="audit-logs.html">' +
              '<i class="bi bi-journal-code me-1"></i> Audit Logs' +
            '</a>' +
          '</li>'
          : '') +
        '</ul>' +
        
        '<div class="d-flex align-items-center gap-3">' +
          (user.role === 'Approval Team' ? 
          '<button type="button" class="btn btn-link position-relative me-2 text-decoration-none p-0" id="navNotificationBell" title="Pending Approvals" data-bs-toggle="modal" data-bs-target="#notificationModal">' +
            '<i class="bi bi-bell-fill text-warning fs-5"></i>' +
          '</button>' : '') +
          '<div class="bg-dark bg-opacity-50 border border-secondary rounded p-1 d-flex align-items-center">' +
            '<span class="text-secondary small px-2">Role:</span>' +
            '<select id="roleDemoSwitcher" class="form-select form-select-sm bg-dark text-white border-0 shadow-none" onchange="switchRole(this.value)">' +
              '<option value="user@cams.com|User" ' + (user.role==='User'?'selected':'') + '>User</option>' +
              '<option value="approver@cams.com|Approval Team" ' + (user.role==='Approval Team'?'selected':'') + '>Approval Team</option>' +
              '<option value="admin@cams.com|Admin" ' + (user.role==='Admin'?'selected':'') + '>Admin</option>' +
            '</select>' +
          '</div>' +
          '<div class="vr bg-secondary mx-2"></div>' +
          '<div class="d-flex align-items-center gap-2">' +
            '<i class="bi bi-person-circle fs-4 text-secondary"></i>' +
            '<div class="d-flex flex-column lh-sm">' +
              '<span class="text-white fw-medium small">' + user.name + '</span>' +
              '<span class="text-primary" style="font-size: 0.7rem;">' + user.role + '</span>' +
            '</div>' +
            '<button onclick="logout()" class="btn btn-link text-secondary p-0 ms-2" title="Logout"><i class="bi bi-box-arrow-right"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</nav>';

  document.body.insertAdjacentHTML('afterbegin', navHTML);
  
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.cams-nav-link').forEach(link => {
    if (link.getAttribute('href') === currentPath) link.classList.add('active');
  });

  if (user.role === 'Approval Team') {
    // Inject Modal HTML
    const modalHTML = 
      '<div class="modal fade" id="notificationModal" tabindex="-1" aria-hidden="true">' +
        '<div class="modal-dialog modal-dialog-scrollable">' +
          '<div class="modal-content bg-dark border-secondary text-white">' +
            '<div class="modal-header border-secondary">' +
              '<h5 class="modal-title"><i class="bi bi-bell-fill text-warning me-2"></i>Pending Approvals</h5>' +
              '<button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>' +
            '</div>' +
            '<div class="modal-body" id="notificationModalBody">' +
              '<div class="text-center py-4 text-secondary">Loading pending requests...</div>' +
            '</div>' +
            '<div class="modal-footer border-secondary">' +
              '<a href="approval-dashboard.html" class="btn btn-primary w-100">Go to Approval Dashboard</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    getAllRequests().then(reqs => {
      const pendingReqs = reqs.filter(r => r.status === 'Pending Approval');
      if (pendingReqs.length > 0) {
        document.getElementById('navNotificationBell').innerHTML += 
          '<span class="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle" style="padding: 0.25rem !important;"><span class="visually-hidden">New alerts</span></span>';
        
        let bodyHTML = '<div class="list-group list-group-flush rounded">';
        pendingReqs.forEach(r => {
          // Attempt to extract some description/justification context
          let desc = r.business_justification || r.other_justification || (r.type + ' request');
          bodyHTML += 
            '<a href="request-details.html?type=' + r.type + '&id=' + r.id + '" class="list-group-item list-group-item-action bg-dark text-white border-secondary mb-2 rounded border">' +
              '<div class="d-flex w-100 justify-content-between">' +
                '<h6 class="mb-1 text-info">REQ-' + r.id + ' (' + r.type.toUpperCase() + ')</h6>' +
                '<small class="text-muted">' + new Date(r.created_at).toLocaleDateString() + '</small>' +
              '</div>' +
              '<p class="mb-1 small fw-medium">' + r.user_name + ' <span class="text-secondary fw-normal">(' + (r.department||'N/A') + ')</span></p>' +
              '<small class="text-secondary text-truncate d-block" title="' + desc + '">' + desc + '</small>' +
            '</a>';
        });
        bodyHTML += '</div>';
        document.getElementById('notificationModalBody').innerHTML = bodyHTML;
      } else {
        document.getElementById('notificationModalBody').innerHTML = '<div class="text-center py-4 text-success"><i class="bi bi-check-circle me-2"></i>You are all caught up! No pending approvals.</div>';
      }
    }).catch(console.error);
  }
}

async function switchRole(val) {
  const parts = val.split('|');
  const email = parts[0];
  const role = parts[1];
  await login(email, role);
  window.location.href = role === 'User' ? 'index.html' : 'approval-dashboard.html';
}

function getStatusBadgeHtml(status) {
  if (status === 'Approved') return '<span class="badge bg-success bg-opacity-25 text-success border border-success border-opacity-50 px-2 py-1"><i class="bi bi-check-circle me-1"></i>Approved</span>';
  if (status === 'Rejected') return '<span class="badge bg-danger bg-opacity-25 text-danger border border-danger border-opacity-50 px-2 py-1"><i class="bi bi-x-circle me-1"></i>Rejected</span>';
  return '<span class="badge bg-warning bg-opacity-25 text-warning border border-warning border-opacity-50 px-2 py-1"><i class="bi bi-clock-history me-1"></i>Pending</span>';
}

function getRiskBadgeHtml(level) {
  if (!level) return '';
  const l = level.toLowerCase();
  if (l === 'critical') return '<span class="badge bg-danger text-white px-2 py-1"><i class="bi bi-exclamation-triangle-fill me-1"></i>Critical</span>';
  if (l === 'high') return '<span class="badge bg-orange text-white px-2 py-1" style="background-color: #fd7e14;"><i class="bi bi-arrow-up-circle-fill me-1"></i>High</span>';
  if (l === 'medium') return '<span class="badge bg-warning text-dark px-2 py-1"><i class="bi bi-dash-circle-fill me-1"></i>Medium</span>';
  return '<span class="badge bg-info text-white px-2 py-1"><i class="bi bi-arrow-down-circle-fill me-1"></i>Low</span>';
}

async function quickReview(type, id, action) {
  try {
    await reviewRequest(type, id, action, 'Quick ' + action + ' from Dashboard');
    window.location.reload();
  } catch (err) {
    alert('Failed to ' + action + ' request.');
  }
}

// Dashboard — Fetch enrollments & courses, DOM updates, enroll/drop actions
document.addEventListener('DOMContentLoaded', () => {
  const studentNameEl = document.getElementById('student-name');
  const statEnrolled = document.getElementById('stat-enrolled');
  const statCredits = document.getElementById('stat-credits');
  const statAvailable = document.getElementById('stat-available');
  const coursesGrid = document.getElementById('courses-grid');
  const enrollmentsTbody = document.getElementById('enrollments-tbody');
  const enrollmentsTable = document.getElementById('enrollments-table');
  const noEnrollments = document.getElementById('no-enrollments');
  const alertSuccess = document.getElementById('alert-success');
  const alertError = document.getElementById('alert-error');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');
  const logoutBtn = document.getElementById('logout-btn');

  let enrolledCourseIds = new Set();

  // --- Alert helpers ---
  function showAlert(type, message) {
    alertSuccess.classList.remove('show');
    alertError.classList.remove('show');
    if (type === 'success') {
      successMessage.textContent = message;
      alertSuccess.classList.add('show');
    } else {
      errorMessage.textContent = message;
      alertError.classList.add('show');
    }
    // Auto-hide after 4 seconds
    setTimeout(() => {
      alertSuccess.classList.remove('show');
      alertError.classList.remove('show');
    }, 4000);
  }

  // --- Check authentication ---
  async function checkAuth() {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (!data.success) {
        window.location.href = 'login.html';
        return;
      }
      studentNameEl.textContent = data.student.name;
    } catch {
      window.location.href = 'login.html';
    }
  }

  // --- Load my enrollments ---
  async function loadMyEnrollments() {
    try {
      const res = await fetch('/api/enrollments/my');
      const data = await res.json();

      if (!data.success) return;

      const enrollments = data.enrollments;
      enrolledCourseIds = new Set(enrollments.map(e => e.courseId._id));

      if (enrollments.length === 0) {
        enrollmentsTable.style.display = 'none';
        noEnrollments.style.display = 'block';
        statEnrolled.textContent = '0';
        statCredits.textContent = '0';
        return;
      }

      noEnrollments.style.display = 'none';
      enrollmentsTable.style.display = 'table';

      let totalCredits = 0;
      enrollmentsTbody.innerHTML = '';

      enrollments.forEach(enrollment => {
        const course = enrollment.courseId;
        totalCredits += course.credits;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${course.title}</td>
          <td><span class="course-code">${course.code}</span></td>
          <td>${course.instructor}</td>
          <td>${course.credits}</td>
          <td>${new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
          <td>
            <button class="btn btn-danger btn-sm drop-btn" data-id="${enrollment._id}" data-title="${course.title}">
              Drop
            </button>
          </td>
        `;
        enrollmentsTbody.appendChild(tr);
      });

      statEnrolled.textContent = enrollments.length;
      statCredits.textContent = totalCredits;

      // Attach drop handlers
      document.querySelectorAll('.drop-btn').forEach(btn => {
        btn.addEventListener('click', () => dropCourse(btn.dataset.id, btn.dataset.title));
      });

    } catch (error) {
      showAlert('error', 'Failed to load your enrollments.');
    }
  }

  // --- Load available courses ---
  async function loadCourses() {
    try {
      const res = await fetch('/api/courses');
      const data = await res.json();

      if (!data.success) return;

      const courses = data.courses;
      statAvailable.textContent = courses.length;

      coursesGrid.innerHTML = '';

      courses.forEach(course => {
        const seatsLeft = course.capacity - course.enrolled;
        const isFull = seatsLeft <= 0;
        const isEnrolled = enrolledCourseIds.has(course._id);
        const fillPercent = Math.min((course.enrolled / course.capacity) * 100, 100);

        const card = document.createElement('div');
        card.className = 'course-card';
        card.innerHTML = `
          <div class="course-card-header">
            <span class="course-code">${course.code}</span>
            <span class="course-credits">${course.credits} Credits</span>
          </div>
          <h3>${course.title}</h3>
          <p class="course-desc">${course.description}</p>
          <div class="course-meta">
            <span class="course-instructor">👤 ${course.instructor}</span>
            <span class="course-seats ${isFull ? 'full' : 'available'}">
              ${isFull ? 'Full' : seatsLeft + ' seats left'}
            </span>
          </div>
          <div class="capacity-bar">
            <div class="capacity-fill ${fillPercent > 80 ? 'high' : ''}" style="width: ${fillPercent}%"></div>
          </div>
          <button class="btn ${isEnrolled ? 'btn-secondary' : (isFull ? 'btn-secondary' : 'btn-primary')} btn-sm enroll-btn"
            data-id="${course._id}"
            data-title="${course.title}"
            ${isEnrolled || isFull ? 'disabled' : ''}>
            ${isEnrolled ? '✓ Enrolled' : (isFull ? 'Full' : 'Enroll Now')}
          </button>
        `;
        coursesGrid.appendChild(card);
      });

      // Attach enroll handlers
      document.querySelectorAll('.enroll-btn:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => enrollInCourse(btn.dataset.id, btn.dataset.title));
      });

    } catch (error) {
      showAlert('error', 'Failed to load courses.');
    }
  }

  // --- Enroll in a course ---
  async function enrollInCourse(courseId, courseTitle) {
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId })
      });

      const data = await res.json();

      if (data.success) {
        showAlert('success', data.message);
        await loadMyEnrollments();
        await loadCourses();
      } else {
        showAlert('error', data.message);
      }
    } catch (error) {
      showAlert('error', 'Failed to enroll. Please try again.');
    }
  }

  // --- Drop a course ---
  async function dropCourse(enrollmentId, courseTitle) {
    if (!confirm(`Are you sure you want to drop "${courseTitle}"?`)) return;

    try {
      const res = await fetch(`/api/enrollments/${enrollmentId}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (data.success) {
        showAlert('success', `Dropped "${courseTitle}" successfully.`);
        await loadMyEnrollments();
        await loadCourses();
      } else {
        showAlert('error', data.message);
      }
    } catch (error) {
      showAlert('error', 'Failed to drop course. Please try again.');
    }
  }

  // --- Logout ---
  logoutBtn.addEventListener('click', async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = 'login.html';
    } catch {
      window.location.href = 'login.html';
    }
  });

  // --- Initialize ---
  async function init() {
    await checkAuth();
    await loadMyEnrollments();
    await loadCourses();
  }

  init();
});

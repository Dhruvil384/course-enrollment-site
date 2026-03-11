// Login page — form validation & Fetch API submission
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const submitBtn = document.getElementById('login-btn');
  const alertSuccess = document.getElementById('alert-success');
  const alertError = document.getElementById('alert-error');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');

  function showError(groupId, errorId, message) {
    const group = document.getElementById(groupId);
    const error = document.getElementById(errorId);
    group.classList.add('has-error');
    error.textContent = message;
  }

  function clearError(groupId) {
    document.getElementById(groupId).classList.remove('has-error');
  }

  function clearAllErrors() {
    ['email-group', 'password-group'].forEach(id => clearError(id));
  }

  function isValidEmail(email) {
    return /^\S+@\S+\.\S+$/.test(email);
  }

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
  }

  function hideAlerts() {
    alertSuccess.classList.remove('show');
    alertError.classList.remove('show');
  }

  // Real-time validation
  emailInput.addEventListener('blur', () => {
    if (!isValidEmail(emailInput.value.trim())) {
      showError('email-group', 'email-error', 'Please enter a valid email address');
    } else {
      clearError('email-group');
    }
  });

  passwordInput.addEventListener('blur', () => {
    if (passwordInput.value.length === 0) {
      showError('password-group', 'password-error', 'Please enter your password');
    } else {
      clearError('password-group');
    }
  });

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlerts();
    clearAllErrors();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    let isValid = true;

    if (!isValidEmail(email)) {
      showError('email-group', 'email-error', 'Please enter a valid email address');
      isValid = false;
    }
    if (password.length === 0) {
      showError('password-group', 'password-error', 'Please enter your password');
      isValid = false;
    }

    if (!isValid) return;

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Logging in...';

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', 'Login successful! Redirecting...');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } else {
        showAlert('error', data.message);
      }
    } catch (error) {
      showAlert('error', 'Network error. Please check your connection and try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Log In';
    }
  });
});

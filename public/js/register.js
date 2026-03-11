// Register page — form validation & Fetch API submission
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('register-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirm-password');
  const submitBtn = document.getElementById('register-btn');
  const alertSuccess = document.getElementById('alert-success');
  const alertError = document.getElementById('alert-error');
  const successMessage = document.getElementById('success-message');
  const errorMessage = document.getElementById('error-message');

  // Validation helpers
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
    ['name-group', 'email-group', 'password-group', 'confirm-password-group']
      .forEach(id => clearError(id));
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

  // Real-time validation on blur
  nameInput.addEventListener('blur', () => {
    if (nameInput.value.trim().length < 2) {
      showError('name-group', 'name-error', 'Name must be at least 2 characters');
    } else {
      clearError('name-group');
    }
  });

  emailInput.addEventListener('blur', () => {
    if (!isValidEmail(emailInput.value.trim())) {
      showError('email-group', 'email-error', 'Please enter a valid email address');
    } else {
      clearError('email-group');
    }
  });

  passwordInput.addEventListener('blur', () => {
    if (passwordInput.value.length < 6) {
      showError('password-group', 'password-error', 'Password must be at least 6 characters');
    } else {
      clearError('password-group');
    }
  });

  confirmPasswordInput.addEventListener('blur', () => {
    if (confirmPasswordInput.value !== passwordInput.value) {
      showError('confirm-password-group', 'confirm-password-error', 'Passwords do not match');
    } else {
      clearError('confirm-password-group');
    }
  });

  // Form submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlerts();
    clearAllErrors();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // Client-side validation
    let isValid = true;

    if (name.length < 2) {
      showError('name-group', 'name-error', 'Name must be at least 2 characters');
      isValid = false;
    }
    if (!isValidEmail(email)) {
      showError('email-group', 'email-error', 'Please enter a valid email address');
      isValid = false;
    }
    if (password.length < 6) {
      showError('password-group', 'password-error', 'Password must be at least 6 characters');
      isValid = false;
    }
    if (password !== confirmPassword) {
      showError('confirm-password-group', 'confirm-password-error', 'Passwords do not match');
      isValid = false;
    }

    if (!isValid) return;

    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Creating Account...';

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (data.success) {
        showAlert('success', data.message);
        form.reset();
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      } else {
        showAlert('error', data.message);
      }
    } catch (error) {
      showAlert('error', 'Network error. Please check your connection and try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Create Account';
    }
  });
});

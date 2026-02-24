/**
 * @module form
 * Handles contact form validation, submission simulation, and UI feedback.
 *
 * Separation rationale: Form validation is stateful, event-driven code with
 * multiple states (default / error / loading / success). A dedicated module
 * keeps this complexity away from routing and animation logic.
 *
 * @exports { initForm }
 */

/** Validation rules for each field */
const FIELDS = [
  {
    id    : 'cf-name',
    errId : 'cf-name-err',
    test  : v => v.trim().length > 1,
  },
  {
    id    : 'cf-email',
    errId : 'cf-email-err',
    test  : v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  },
  {
    id    : 'cf-subject',
    errId : 'cf-subject-err',
    test  : v => v.trim().length > 2,
  },
  {
    id    : 'cf-message',
    errId : 'cf-message-err',
    test  : v => v.trim().length >= 20,
  },
];

/**
 * Validate a single field.
 * @param {{ id: string, errId: string, test: (v: string) => boolean }} rule
 * @returns {boolean} true if valid
 */
function validateField({ id, errId, test }) {
  const el  = document.getElementById(id);
  const err = document.getElementById(errId);
  if (!el || !err) return true;

  const valid = test(el.value);
  el.classList.toggle('error', !valid);
  err.classList.toggle('visible', !valid);

  if (!valid) {
    el.setAttribute('aria-invalid', 'true');
  } else {
    el.removeAttribute('aria-invalid');
  }

  return valid;
}

/**
 * Set the submit button into loading state.
 * @param {HTMLButtonElement} btn
 */
function setLoading(btn) {
  const spinner = btn.querySelector('.spinner');
  const text    = btn.querySelector('.btn-text');
  if (spinner) spinner.style.display = 'block';
  if (text)    text.textContent = 'Sending…';
  btn.disabled = true;
  btn.classList.add('loading');
}

/**
 * Show the success confirmation UI.
 */
function showSuccess() {
  const fields  = document.getElementById('form-fields');
  const success = document.getElementById('form-success');
  if (fields)  fields.style.display  = 'none';
  if (success) success.style.display = 'block';
}

/**
 * Initialize contact form.
 * Attaches submit handler and live blur validation.
 * Safe to call on every contact page visit.
 */
export function initForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  // Prevent duplicate listener by cloning the form
  const newForm = form.cloneNode(true);
  form.parentNode.replaceChild(newForm, form);

  // Submit handler
  newForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const allValid = FIELDS.map(validateField).every(Boolean);
    if (!allValid) return;

    const submitBtn = document.getElementById('submit-btn');
    setLoading(submitBtn);

    // Simulate async API call
    setTimeout(showSuccess, 1800);
  });

  // Live blur validation — remove errors as user corrects input
  FIELDS.forEach(({ id, errId }) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      el.classList.remove('error');
      const err = document.getElementById(errId);
      if (err) err.classList.remove('visible');
      el.removeAttribute('aria-invalid');
    });
  });
}

// src/js/validation.js
// Inline form prevalidation. Forms use `novalidate` so the browser does not show
// its own bubbles; instead we read the Constraint Validation API (input.validity)
// and write our own message under each field.

// Turns the browser's validity flags into a readable message.
const messageFor = (input) => {
  const { validity } = input;
  if (validity.valueMissing) return 'This field is required.';
  if (validity.typeMismatch) return input.type === 'email' ? 'Enter a valid email address.' : 'Enter a valid value.';
  if (validity.badInput) return 'Enter a valid number.';
  if (validity.tooShort) return `Use at least ${input.minLength} characters.`;
  if (validity.tooLong) return `Use at most ${input.maxLength} characters.`;
  if (validity.rangeUnderflow) return `Must be at least ${input.min}.`;
  if (validity.rangeOverflow) return `Must be at most ${input.max}.`;
  if (validity.stepMismatch) return `Use steps of ${input.step}.`;
  if (validity.patternMismatch) return input.placeholder ? `Use the format ${input.placeholder}.` : 'Use the format shown.';
  return '';
};

// Shows (or clears, when message is '') the inline error for one field.
export const showError = (form, name, message) => {
  const errorEl = form.querySelector(`#${name}-error`);
  if (errorEl) errorEl.textContent = message;

  const input = form.elements.namedItem(name);
  if (input instanceof HTMLElement) {
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
  }
};

// Attaches prevalidation to a form.
//   checks:  { fieldName: (formData) => 'error message' | '' } for rules HTML cannot express
//   onValid: called with a plain object of the form values when every field passes
// An input with data-validates="otherField" re-checks otherField when it changes
// (for example, changing the password re-checks "confirm password").
export const attachValidation = (form, { checks = {}, onValid }) => {
  const validateField = (name) => {
    const input = form.elements.namedItem(name);
    let message = input instanceof HTMLElement && input.willValidate ? messageFor(input) : '';
    if (!message && checks[name]) message = checks[name](new FormData(form)) || '';
    showError(form, name, message);
    return message === '';
  };

  const fieldNames = () => {
    const named = [...form.elements]
      .filter((el) => el.name && !['hidden', 'submit', 'button'].includes(el.type))
      .map((el) => el.name);
    return [...new Set([...named, ...Object.keys(checks)])];
  };

  const onFieldEvent = (event) => {
    const { name, dataset, classList } = event.target;
    if (!name) return;
    // While typing, only re-check fields that are already showing an error.
    if (event.type === 'input' && !classList.contains('is-invalid')) return;
    validateField(name);
    if (dataset.validates) validateField(dataset.validates);
  };

  form.addEventListener('focusout', onFieldEvent);
  form.addEventListener('change', onFieldEvent);
  form.addEventListener('input', onFieldEvent);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = fieldNames().map((name) => [name, validateField(name)]);
    const firstInvalid = results.find(([, ok]) => !ok);

    if (firstInvalid) {
      form.querySelector('.is-invalid, [aria-invalid="true"]')?.focus();
      return;
    }
    onValid(Object.fromEntries(new FormData(form)));
  });
};

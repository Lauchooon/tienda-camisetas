/** Formulario de envío: validación por reglas y modal de confirmación. */

const LETTERS = /^[\p{L}][\p{L}' .-]*$/u;
const DIGITS = /^\d+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const required = (value) => (value ? '' : 'Este campo es obligatorio.');
const minLength = (min) => (value) => (value.length >= min ? '' : `Ingresá al menos ${min} caracteres.`);
const maxLength = (max) => (value) => (value.length <= max ? '' : `Ingresá como máximo ${max} caracteres.`);
const matches = (pattern, message) => (value) => (pattern.test(value) ? '' : message);
const digitsBetween = (min, max) => (value) =>
  value.length >= min && value.length <= max ? '' : `Debe tener entre ${min} y ${max} dígitos.`;

const nameRules = [required, matches(LETTERS, 'Usá solo letras.'), minLength(2), maxLength(50)];

// Para sumar o cambiar validaciones solo se modifica este objeto
const FIELDS = {
  nombre: { label: 'Nombre', rules: nameRules },
  apellido: { label: 'Apellido', rules: nameRules },
  email: { label: 'Email', rules: [required, matches(EMAIL, 'Ingresá un email válido, por ejemplo nombre@correo.com.'), maxLength(100)] },
  telefono: { label: 'Teléfono', rules: [required, matches(DIGITS, 'Usá solo números, sin espacios ni guiones.'), digitsBetween(8, 15)] },
  direccion: { label: 'Dirección', rules: [required, minLength(5), maxLength(100)] },
  ciudad: { label: 'Ciudad', rules: [required, matches(LETTERS, 'Usá solo letras.'), minLength(2), maxLength(60)] },
  codigoPostal: { label: 'Código postal', rules: [required, matches(DIGITS, 'Usá solo números.'), digitsBetween(4, 8)] },
};

/** Devuelve el primer mensaje de error del campo, o '' si es válido. */
export function validateField(name, value) {
  const trimmed = value.trim();
  for (const rule of FIELDS[name].rules) {
    const error = rule(trimmed);
    if (error) return error;
  }
  return '';
}

function checkInput(input) {
  const error = validateField(input.name, input.value);
  input.classList.toggle('is-invalid', Boolean(error));
  input.classList.toggle('is-valid', !error);
  input.setAttribute('aria-invalid', String(Boolean(error)));
  document.getElementById(`error-${input.name}`).textContent = error;
  return !error;
}

function resetForm(form, inputs) {
  form.reset();
  inputs.forEach((input) => {
    input.classList.remove('is-valid', 'is-invalid');
    input.removeAttribute('aria-invalid');
    document.getElementById(`error-${input.name}`).textContent = '';
  });
}

/** Usa textContent: lo que escribe el usuario nunca se interpreta como HTML. */
function showSummary(list, data) {
  list.replaceChildren(
    ...data.flatMap(([label, value]) => {
      const term = Object.assign(document.createElement('dt'), { className: 'col-sm-4', textContent: label });
      const detail = Object.assign(document.createElement('dd'), { className: 'col-sm-8 text-break', textContent: value });
      return [term, detail];
    }),
  );
}

export function initCheckoutForm() {
  const form = document.getElementById('form-envio');
  const modalElement = document.getElementById('modal-envio');
  const modal = window.bootstrap.Modal.getOrCreateInstance(modalElement);
  const summary = document.getElementById('modal-envio-datos');
  const submitButton = form.querySelector('[type="submit"]');
  const inputs = Object.keys(FIELDS).map((name) => form.elements[name]);

  inputs.forEach((input) => {
    // Se valida al salir de un campo completado y luego mientras se corrige
    input.addEventListener('blur', () => { if (input.value) checkInput(input); });
    input.addEventListener('input', () => { if (input.hasAttribute('aria-invalid')) checkInput(input); });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const invalid = inputs.filter((input) => !checkInput(input));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    showSummary(summary, inputs.map((input) => [FIELDS[input.name].label, input.value.trim()]));
    resetForm(form, inputs);
    modal.show();
  });

  modalElement.addEventListener('hide.bs.modal', () => document.activeElement?.blur());
  modalElement.addEventListener('hidden.bs.modal', () => {
    summary.replaceChildren(); // no quedan datos personales en el DOM
    submitButton.focus();
  });
}

/** Utilidades compartidas por toda la app (principio DRY). */

const priceFormatter = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'USD' });

export const formatPrice = (value) => priceFormatter.format(value);

/** Escapa texto externo (API o usuario) antes de insertarlo con innerHTML. */
export const escapeHTML = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

/** Notificación breve y no bloqueante (SweetAlert2 toast). */
export const showToast = (title, icon = 'success') =>
  window.Swal.fire({
    toast: true,
    position: 'bottom-end',
    icon,
    title,
    showConfirmButton: false,
    timer: 2200,
    timerProgressBar: true,
  });

/** Si una imagen externa falla, se reemplaza por una ilustración local. */
export const useImageFallback = (img) => {
  img.addEventListener('error', () => { img.src = 'assets/img/sin-imagen.svg'; }, { once: true });
};

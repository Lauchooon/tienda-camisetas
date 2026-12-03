/** Modal de detalle de producto. No conoce el carrito: avisa mediante onAdd. */

import { formatPrice, useImageFallback } from '../utils.js';

export function initProductModal({ onAdd }) {
  const element = document.getElementById('modal-producto');
  const modal = window.bootstrap.Modal.getOrCreateInstance(element);
  const title = document.getElementById('modal-producto-titulo');
  const image = document.getElementById('modal-producto-imagen');
  const price = document.getElementById('modal-producto-precio');
  const description = document.getElementById('modal-producto-descripcion');
  const addButton = document.getElementById('modal-producto-agregar');

  let currentProduct = null;
  let trigger = null;

  addButton.addEventListener('click', () => {
    if (!currentProduct) return;
    const product = currentProduct;
    currentProduct = null; // evita agregar dos veces con un doble clic mientras se cierra
    modal.hide();
    onAdd(product);
  });

  // Accesibilidad: se libera el foco antes de ocultar y se devuelve a la card de origen
  element.addEventListener('hide.bs.modal', () => document.activeElement?.blur());
  element.addEventListener('hidden.bs.modal', () => trigger?.focus());

  return {
    open(product, openedFrom) {
      currentProduct = product;
      trigger = openedFrom;
      title.textContent = product.title;
      price.textContent = formatPrice(product.price);
      description.textContent = product.description;
      useImageFallback(image);
      image.src = product.image;
      image.alt = product.title;
      image.classList.remove('d-none');
      modal.show();
    },
  };
}

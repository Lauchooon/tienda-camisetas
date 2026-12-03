# La 10: e-commerce de camisetas de fútbol

Trabajo práctico de **Laboratorio de Aplicaciones Web Cliente** (instructor: Carlos Jesus).

## Participante

| GitHub | Desarrollo |
|---|---|
| [@Lauchooon](https://github.com/Lauchooon) | Proyecto individual: estructura HTML, estilos, consumo de la API, `localStorage`, cards, modal, carrito, buscador, categorías, formulario de envío y documentación |

## Tecnologías

- HTML5 semántico y CSS3
- Bootstrap 5.3 y Bootstrap Icons (CDN)
- JavaScript ES6+ con módulos, `fetch` y `localStorage`
- SweetAlert2 para los mensajes
- Google Fonts: Oswald e Inter

## Funcionalidades

- Listado de productos en cards responsivas
- Modal con el detalle de cada producto
- Carrito lateral con cantidades, subtotales, total y badge de unidades
- Carrito persistente en `localStorage`
- Finalizar compra y eliminar todos los productos
- Buscador en tiempo real (sin distinguir mayúsculas ni acentos)
- Filtro por categorías, combinable con el buscador
- Formulario de envío con validaciones y modal con los datos ingresados

## Cómo ejecutarlo

Los módulos ES6 necesitan un servidor local (no funciona abriendo el archivo con doble clic).

1. Clonar el repositorio.
2. Abrir la carpeta en VS Code.
3. Usar la extensión **Live Server** sobre `index.html`.

## API

Base: `https://web-api-products.runasp.net/api`

| Endpoint | Uso |
|---|---|
| `GET /Products` | Productos; se muestran los de fútbol de la categoría *Sports* |
| `GET /Categories` | Identificar la categoría *Sports* |

Como la API tiene pocos artículos de fútbol, el catálogo se complementa con `data/camisetas.json`, que además funciona como respaldo si la API no responde. Las categorías de la tienda (Clubes argentinos, Selecciones, Clubes europeos, Retro y Entrenamiento) se definen en `src/api.js`.

## Estructura

```text
├── index.html
├── css/styles.css
├── assets/img/
├── data/camisetas.json
└── src/
    ├── index.js              Punto de entrada
    ├── api.js                Consumo de la API
    ├── storage.js            localStorage
    ├── utils.js              Funciones compartidas
    └── components/
        ├── cards.js
        ├── modal.js
        ├── cart.js
        └── checkoutForm.js
```

## Diseño del código

- **Responsabilidad única:** cada módulo se ocupa de una sola cosa; solo `storage.js` accede a `localStorage`.
- **DRY:** formato de precios, escape de HTML y avisos están en `utils.js`.
- **Abierto a cambios:** validaciones, acciones del carrito y reglas de categorías se amplían agregando entradas.

## Validaciones del formulario

| Campo | Regla |
|---|---|
| Nombre y apellido | Obligatorio, solo letras, 2 a 50 caracteres |
| Email | Obligatorio, formato válido |
| Teléfono | Obligatorio, numérico, 8 a 15 dígitos |
| Dirección | Obligatoria, 5 a 100 caracteres |
| Ciudad | Obligatoria, solo letras, 2 a 60 caracteres |
| Código postal | Obligatorio, numérico, 4 a 8 dígitos |

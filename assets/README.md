# Pendientes: archivos y datos que faltan

La web funciona sin todo esto (cada punto tiene un comportamiento de respaldo), pero queda mejor con ello.

## Archivos

| Archivo | Formato | Tamaño recomendado | Para qué se usa | Si falta |
|---|---|---|---|---|
| `assets/img/guillermo.webp` | WebP (si usas JPG, cambia la ruta en `PHOTO`, en `index.html`) | 512×512 px, cuadrada, cara centrada, < 80 KB | Foto dentro del hexágono central | Se ve el nombre "Guillermo" |

Archivos que ya están generados y que puedes sustituir si quieres:

| Archivo | Formato | Tamaño | Notas |
|---|---|---|---|
| `assets/og-image.jpg` | JPG | 1200×630 px, < 300 KB | Imagen al compartir el enlace. Generada a partir del hero; vuelve a generarla cuando tengas foto. |
| `assets/favicon.svg` | SVG | cuadrado | Hexágono con las iniciales GR |
| `assets/apple-touch-icon.png` | PNG | 180×180 px | Icono en iOS |
| `assets/icon-512.png` | PNG | 512×512 px | Icono del manifest |

## Datos que rellenar en `index.html` (busca `TODO`)

| Constante | Qué poner | Si está vacía |
|---|---|---|
| `PROJECT_LINKS` | URL de los repos y demos públicos (GESCOM, ORIGAMI, demo hexagonal) | No se muestran los botones "Ver código" / "Ver demo" |
| `QUOTES` | Recomendaciones reales (tutor de prácticas, compañeros) | No se muestra el bloque "Lo que dicen de mí" |
| `CONTACT_ENDPOINT` | URL de un formulario de Formspree (`https://formspree.io/f/xxxx`) | El formulario abre el correo con el mensaje ya escrito |
| `GOATCOUNTER_CODE` | Tu código de GoatCounter (`https://<código>.goatcounter.com`) | No hay analítica |
| `LINKS.updated` + pie | Fecha de la última actualización del contenido | Muestra "diciembre de 2026" |
| Cifras de CiviDesk | Métricas reales de impacto (usuarios, cobertura, rendimiento) | Se muestran las cifras actuales |

Después de cambiar textos de las secciones, ejecuta `npm run prerender` (ver README principal).

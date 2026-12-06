# Guillermo Rejón Roldán · Portfolio

Portfolio de un desarrollador backend (Java y Spring Boot) en Granada, España.

**Web:** https://guillermorejon.github.io

## Qué incluye

- **Sobre mí, Experiencia, Proyectos, Stack, Formación y Contacto**, en español e inglés.
- **CiviDesk**: caso práctico de un backend de reserva de puestos con arquitectura hexagonal, con un recorrido paso a paso por el sistema.
- **CV descargable** en español e inglés.

## Cómo funciona

La página es su propio sistema hexagonal: el dominio es Guillermo y cada sección es un puerto. Cada sección se abre desde el diagrama de hexágonos o desde las pestañas, que tienen forma de endpoints (`GET /api/perfil`, `POST /api/contacto`…).

- **Vista / JSON**: cada respuesta se puede ver como página o como JSON.
- **Consola**: se pueden escribir peticiones (`GET /api/proyectos`, `curl …`). Las rutas que no existen devuelven un 404 con el formato de error de Spring Boot, y un método incorrecto devuelve 405.
- **Rutas escondidas** para quien conoce Spring Boot: `/actuator/health`, `/swagger-ui`, `/v3/api-docs` y `/api/cv`.
- **Contacto**: `POST /api/contacto` es un formulario de verdad, con validación que devuelve 400 como Bean Validation.
- **Cabeceras de la respuesta** y tiempo de render real.
- Tema claro y oscuro, accesible con teclado y lector de pantalla, versión para imprimir y contenido visible sin JavaScript.

## Hecho con

- HTML, CSS y JavaScript sin frameworks, en un único `index.html`
- Canvas API para el fondo animado y SVG para el diagrama
- Fuentes servidas desde el propio dominio (Space Grotesk, Inter, JetBrains Mono · SIL OFL)
- GitHub Pages

## Desarrollo

La web no necesita compilación: basta con abrir `index.html` o servir la carpeta. Las herramientas de desarrollo usan Node y Playwright:

```bash
npm install
npx playwright install chromium
npm run prerender   # regenera el contenido estático (SEO / sin JavaScript) después de cambiar textos
npm test            # comprueba que el prerender está al día y ejecuta las pruebas de humo
```

Archivos y datos pendientes de añadir: [`assets/README.md`](assets/README.md).
Plan del repositorio público de demo: [`docs/demo-repo-hexagonal.md`](docs/demo-repo-hexagonal.md).

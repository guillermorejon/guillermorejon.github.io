# Plan: repositorio público de demo con arquitectura hexagonal

CiviDesk es código privado de Cívica Software, así que un técnico que visite el portfolio no puede ver
cómo programas. Este repo lo soluciona: una versión **escrita desde cero** (sin copiar código de la
empresa) con los mismos patrones.

## Propuesta
- **Nombre:** `desk-booking-hexagonal`
- **Stack:** Java 21, Spring Boot 3.x, PostgreSQL (Testcontainers en los tests), springdoc-openapi.
- **Alcance mínimo (1–2 fines de semana):**
  - Módulo `reservation`: crear, confirmar, cancelar y listar mis reservas.
  - Módulo `desk`: puestos y disponibilidad por fecha.
  - Value Objects (`ReservationId`, `ReservationDate`, `DeskCode`), agregado `Reservation` con su ciclo de vida.
  - Puertos de escritura y lectura separados; adaptador JPA con mapper.
  - Excepciones de dominio traducidas a HTTP (409 en conflicto) en un manejador global.
  - Seguridad simplificada (usuario fijo o JWT de prueba) en vez de Azure AD.
- **Calidad visible:**
  - GitHub Actions: build + tests en cada push, con badge en el README.
  - JaCoCo con badge de cobertura (objetivo: dominio > 90 %).
  - README con un diagrama de la arquitectura, cómo ejecutarlo (`docker compose up`) y enlaces a los ADR.
  - Carpeta `docs/adr/` con 3–4 decisiones (por qué hexagonal, por qué puertos de lectura separados...).

## Cuando esté publicado
1. En `index.html`, añade el repo en `PROJECT_LINKS.hexdemo.repos` (por ejemplo `[["","https://github.com/guillermorejon/..."]]`) y `demo` si lo despliegas. La tarjeta aparece sola en Proyectos.
2. Fíjalo en tu perfil de GitHub (Customize your pins).

## Perfil de GitHub
Crea el repo especial `guillermorejon/guillermorejon` con un `README.md`: una línea de quién eres,
el stack, un enlace a este portfolio y al repo de demo. Fija ahí GESCOM, la demo hexagonal y este portfolio.

#!/usr/bin/env node
/*
 * Pruebas de humo del portfolio con Playwright (Chromium).
 * Levanta un servidor estático temporal, abre la página y comprueba lo importante.
 * Uso: npm test   (ejecuta también la comprobación del prerender)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
// Archivos opcionales que pueden no existir todavía (ver assets/README.md): su 404 no es un fallo.
const OPTIONAL = [];

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

let failed = 0;
const ok = (cond, name, extra = '') => { console.log(`${cond ? '  ✓' : '  ✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) failed++; };

(async () => {
  await new Promise(r => server.listen(0, r));
  const BASE = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    page.on('response', r => { const p = new URL(r.url()).pathname; if (r.status() >= 400 && r.url().startsWith(BASE) && !OPTIONAL.includes(p)) errors.push(`${r.status()} ${p}`); });
    const external = [];
    page.on('request', r => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:') && !r.url().startsWith('https://formspree.io/')) external.push(r.url()); });

    console.log('Secciones');
    const sections = ['perfil', 'experiencia', 'proyectos', 'stack', 'formacion', 'contacto'];
    for (const lang of ['es', 'en']) {
      await page.goto(BASE + '?lang=' + lang);
      for (const k of sections) {
        await page.click(`#eps [data-k=${k}]`);
        await page.waitForTimeout(950);
        const h2 = await page.textContent('#body h2').catch(() => '');
        ok(!!h2 && /200 OK/.test(await page.textContent('#req')), `${lang} · ${k}`, h2);
      }
    }

    console.log('Vista JSON');
    await page.goto(BASE + '#proyectos');
    await page.click('#req [data-v=json]');
    for (const k of sections) {
      await page.evaluate(k => { location.hash = k }, k);
      await page.waitForTimeout(100);
      let valid = true; try { JSON.parse(await page.textContent('#body pre')); } catch { valid = false; }
      ok(valid, `JSON válido en ${k}`);
    }
    await page.click('#req [data-v=html]');

    console.log('Consola');
    const run = async c => { await page.fill('#cmd', c); await page.press('#cmd', 'Enter'); await page.waitForTimeout(1000); return (await page.textContent('#req')).replace(/\s+/g, ' '); };
    ok(/200 OK/.test(await run('GET /api/stack')), 'GET /api/stack → 200');
    ok(/200 OK/.test(await run('curl https://guillermorejon.github.io/api/experience')), 'curl con URL completa → 200');
    ok(/404 Not Found/.test(await run('GET /api/no-existe')), 'ruta inexistente → 404');
    ok(/405 Method Not Allowed/.test(await run('GET /api/contacto')), 'método incorrecto → 405');
    ok(/200 OK/.test(await run('GET /actuator/health')) && /"UP"/.test(await page.textContent('#body')), '/actuator/health → UP');
    ok(/200 OK/.test(await run('/swagger-ui')) && (await page.locator('#body .op').count()) >= 6, '/swagger-ui lista las operaciones');
    let docs = false; await run('/v3/api-docs'); try { docs = !!JSON.parse(await page.textContent('#body pre')).openapi; } catch {}
    ok(docs, '/v3/api-docs es un OpenAPI válido');

    console.log('Formulario de contacto');
    await page.goto(BASE + '#contacto');
    await page.click('#cform button[type=submit]');
    ok(/400 Bad Request/.test(await page.textContent('#req')), 'envío vacío → 400 con errores por campo');
    // Envío correcto, con Formspree simulado para no mandar correos reales
    let sent = null;
    await page.route('https://formspree.io/**', r => { sent = JSON.parse(r.request().postData() || '{}'); r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
    await page.fill('[name=name]', 'Test'); await page.fill('[name=email]', 'test@example.com'); await page.fill('[name=message]', 'Mensaje de prueba automática');
    await page.click('#cform button[type=submit]'); await page.waitForTimeout(400);
    ok(/201 Created/.test(await page.textContent('#req')) && sent && sent.email === 'test@example.com', 'envío correcto → 201 y llega a Formspree');
    await page.unroute('https://formspree.io/**');

    console.log('Navegación');
    await page.evaluate(() => localStorage.clear());
    await page.goto(BASE);
    await page.click('#eps [data-k=experiencia]'); await page.waitForTimeout(950);
    await page.click('#eps [data-k=stack]'); await page.waitForTimeout(950);
    await page.goBack(); await page.waitForTimeout(200);
    ok((await page.textContent('#body h2')) === 'Experiencia', 'el botón atrás vuelve a la sección anterior');

    console.log('Tema');
    await page.click('#b-theme');
    ok(await page.evaluate(() => document.documentElement.dataset.theme === 'light'), 'el botón activa el tema claro');
    await page.reload();
    ok(await page.evaluate(() => document.documentElement.dataset.theme === 'light'), 'el tema se recuerda al recargar');
    await page.evaluate(() => localStorage.clear());

    console.log('Sin JavaScript');
    const nojs = await browser.newContext({ javaScriptEnabled: false });
    const p2 = await nojs.newPage();
    await p2.goto(BASE);
    const text = await p2.evaluate(() => document.body.innerText);
    for (const w of ['Sobre mí', 'Cívica Software', 'GESCOM', 'Máster', 'rejoncoder@gmail.com']) ok(text.includes(w), `contenido visible sin JS: ${w}`);
    await nojs.close();

    console.log('Metadatos y archivos');
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    let ld = false; try { ld = JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@type'] === 'Person'; } catch {}
    ok(ld, 'JSON-LD Person válido');
    for (const m of ['og:title', 'og:image', 'twitter:card', 'rel="canonical"', 'hreflang="en"']) ok(html.includes(m), `contiene ${m}`);
    for (const f of ['assets/og-image.jpg', 'assets/favicon.svg', 'assets/apple-touch-icon.png', 'Guillermo_Rejon_Roldan_CV.pdf', 'Guillermo_Rejon_Roldan_CV_EN.pdf', 'robots.txt', 'sitemap.xml', 'site.webmanifest']) ok(fs.existsSync(path.join(ROOT, f)), `existe ${f}`);

    console.log('General');
    ok(errors.length === 0, 'sin errores de JavaScript ni archivos rotos', errors.slice(0, 5).join(' | '));
    ok(external.length === 0, 'sin peticiones a terceros', external.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failed ? `\n${failed} prueba(s) fallida(s)` : '\nTodas las pruebas pasan');
  process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error(e); process.exit(1); });

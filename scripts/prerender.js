#!/usr/bin/env node
/*
 * Genera el contenido estático de index.html a partir del propio JavaScript de la página,
 * para que buscadores, LinkedIn, ATS y navegadores sin JavaScript vean el contenido.
 *
 *  - PRERENDER:perfil -> sección Perfil dentro de #body (la ve todo el mundo hasta que el JS la sustituye).
 *  - PRERENDER:rest   -> resto de secciones dentro de <noscript>.
 *
 * Uso:  npm run prerender           (reescribe index.html)
 *       npm run prerender -- --check (falla si index.html no está al día; útil en CI)
 * Ejecútalo cada vez que cambies textos de las secciones.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const FILE = path.join(__dirname, '..', 'index.html');
const SECTIONS = ['perfil', 'experiencia', 'proyectos', 'stack', 'formacion', 'contacto'];
const check = process.argv.includes('--check');

const between = (html, key, content) => {
  const re = new RegExp(`(<!-- PRERENDER:${key}:START -->)[\\s\\S]*?(<!-- PRERENDER:${key}:END -->)`);
  if (!re.test(html)) throw new Error(`Faltan los marcadores PRERENDER:${key} en index.html`);
  return html.replace(re, (_, a, b) => `${a}${content}${b}`);
};

(async () => {
  const original = fs.readFileSync(FILE, 'utf8');
  // Se renderiza sobre una copia sin el contenido previo, para que el resultado sea estable.
  const clean = between(between(original, 'perfil', ''), 'rest', '');
  const tmp = path.join(__dirname, '..', '.prerender-tmp.html');
  fs.writeFileSync(tmp, clean);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https?:/, r => r.abort()); // sin red: fuentes y analítica no hacen falta
    await page.goto('file://' + tmp);
    const out = await page.evaluate((sections) => {
      const grab = (k) => {
        location.hash = k;
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        const b = document.getElementById('body').cloneNode(true);
        // fuera los controles que sin JavaScript no hacen nada
        b.querySelectorAll('.flow .tabs, .flow .ctrl, #cform, .lanes').forEach(e => e.remove());
        b.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
        return b.innerHTML.trim();
      };
      const res = {};
      for (const k of sections) res[k] = grab(k);
      return res;
    }, SECTIONS);
    let html = between(original, 'perfil', out.perfil);
    html = between(html, 'rest', SECTIONS.slice(1).map(k => `<section class="nojs-sec" id="s-${k}">${out[k]}</section>`).join(''));
    if (check) {
      if (html !== original) { console.error('index.html no está al día: ejecuta "npm run prerender".'); process.exitCode = 1; }
      else console.log('prerender: index.html al día');
    } else {
      fs.writeFileSync(FILE, html);
      console.log('prerender: index.html actualizado (' + SECTIONS.length + ' secciones)');
    }
  } finally {
    await browser.close();
    fs.unlinkSync(tmp);
  }
})().catch(e => { console.error(e); process.exit(1); });

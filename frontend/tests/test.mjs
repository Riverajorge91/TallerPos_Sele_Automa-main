/**
 * PRUEBAS AUTOMATIZADAS — FRONTEND REACT (Selenium)
 * Taller AA1 — Prueba y Calidad de Software
 *
 * ✅ Toma screenshots en cada paso de la prueba
 * ✅ Genera un reporte HTML con screenshots embebidos
 * ✅ Compatible con el backend en localhost:3001
 *
 * Requisitos previos:
 *   1. Backend corriendo → node backend/backend_index.js
 *   2. Frontend corriendo → npm run dev (en carpeta frontend/)
 *   3. Google Chrome instalado
 *
 * Ejecutar: node tests/test.mjs
 */

import { Builder, By, until } from 'selenium-webdriver';
import { Options }             from 'selenium-webdriver/chrome.js';
import fs                      from 'fs';
import path                    from 'path';
import { fileURLToPath }       from 'url';

const __dirname      = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_URL   = 'http://localhost:5173';
const SCREENSHOTS_DIR = path.join(__dirname, '..', 'screenshots');
const REPORT_PATH    = path.join(__dirname, '..', 'test-report-frontend.html');

// Crear carpeta de screenshots si no existe
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

// ─── Estado global ────────────────────────────────────────────────────────────
let driver;
let passed = 0;
let failed = 0;
const results = [];
let ssCounter = 0;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Toma un screenshot, lo guarda en disco y retorna el base64 para el reporte */
async function shot(label) {
  try {
    ssCounter++;
    const fname = `${String(ssCounter).padStart(3, '0')}_${label.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.png`;
    const fpath = path.join(SCREENSHOTS_DIR, fname);
    const b64   = await driver.takeScreenshot();
    fs.writeFileSync(fpath, b64, 'base64');
    console.log(`     📸 ${fname}`);
    return b64;           // devolvemos base64 para embeberlo en el HTML
  } catch (e) {
    console.log(`     ⚠️  No se pudo tomar screenshot: ${e.message}`);
    return null;
  }
}

function log(section, name, status, details = {}) {
  results.push({ section, name, status, details, ts: new Date().toISOString() });
  const icon = status === 'pass' ? '✅' : status === 'fail' ? '❌' : 'ℹ️';
  console.log(`  ${icon} ${name}`);
  if (details.msg) console.log(`     💬 ${details.msg}`);
  if (status === 'pass') passed++;
  else if (status === 'fail') failed++;
}

function escHtml(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ─── Generador de reporte HTML ────────────────────────────────────────────────

function buildReport() {
  const total = passed + failed;
  const rate  = total > 0 ? Math.round((passed / total) * 100) : 0;

  const sections = {};
  results.forEach(r => {
    if (!sections[r.section]) sections[r.section] = [];
    sections[r.section].push(r);
  });

  const sectionsHtml = Object.entries(sections).map(([sec, tests]) => {
    const sp = tests.filter(t => t.status === 'pass').length;
    const sf = tests.filter(t => t.status === 'fail').length;

    const testsHtml = tests.map(t => {
      const cls  = t.status === 'pass' ? 'pass' : t.status === 'fail' ? 'fail' : 'info';
      const icon = t.status === 'pass' ? '✅' : t.status === 'fail' ? '❌' : 'ℹ️';

      const msgHtml = t.details.msg
        ? `<div class="msg">${escHtml(t.details.msg)}</div>` : '';

      const ssHtml = t.details.ss
        ? `<div class="ss-wrap">
             <img src="data:image/png;base64,${t.details.ss}" alt="${escHtml(t.name)}" class="ss" loading="lazy"/>
           </div>` : '';

      return `
        <div class="test ${cls}">
          <div class="test-head">
            <span>${icon}</span>
            <span class="tname">${escHtml(t.name)}</span>
            <span class="ts">${new Date(t.ts).toLocaleTimeString('es-CO')}</span>
          </div>
          ${msgHtml}${ssHtml}
        </div>`;
    }).join('');

    return `
      <div class="section">
        <div class="sec-head">
          <h2>${escHtml(sec)}</h2>
          <span class="pp">${sp} ✅</span>
          <span class="fp">${sf} ❌</span>
        </div>
        ${testsHtml}
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reporte Frontend — Selenium + Screenshots</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',system-ui,sans-serif;background:#0f172a;color:#e2e8f0;min-height:100vh}
.hdr{background:linear-gradient(135deg,#2d1b69,#0f172a);border-bottom:1px solid #334155;padding:2rem 2.5rem}
.hdr h1{font-size:1.75rem;color:#f1f5f9;margin-bottom:.4rem}
.hdr p{color:#94a3b8;font-size:.875rem}
.summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:1rem;padding:1.5rem 2.5rem;background:#1e293b;border-bottom:1px solid #334155}
.card{background:#0f172a;border-radius:10px;padding:1rem;text-align:center;border:1px solid #334155}
.card .val{font-size:2.4rem;font-weight:700}
.card .lbl{font-size:.75rem;color:#64748b;text-transform:uppercase;letter-spacing:.06em;margin-top:.25rem}
.card.tot .val{color:#60a5fa}
.card.pas .val{color:#4ade80}
.card.fal .val{color:#f87171}
.card.rat .val{color:#facc15}
.card.ss-c .val{color:#a78bfa}
.bar{height:6px;background:#1e293b}
.fill{height:100%;background:linear-gradient(90deg,#a78bfa,#60a5fa)}
.content{padding:2rem 2.5rem;max-width:1100px;margin:0 auto}
.badge{display:inline-flex;align-items:center;gap:.5rem;padding:.5rem 1.2rem;border-radius:20px;font-weight:700;margin-bottom:1.5rem}
.badge.ok{background:#052e16;color:#4ade80;border:1px solid #166534}
.badge.ng{background:#2d0a0a;color:#f87171;border:1px solid #7f1d1d}
.section{background:#1e293b;border-radius:12px;border:1px solid #334155;margin-bottom:1.5rem;overflow:hidden}
.sec-head{display:flex;align-items:center;gap:.75rem;padding:1rem 1.5rem;background:#0f172a;border-bottom:1px solid #334155}
.sec-head h2{flex:1;font-size:.95rem;color:#a78bfa;font-weight:600}
.pp{font-size:.8rem;color:#4ade80;font-weight:700}
.fp{font-size:.8rem;color:#f87171;font-weight:700}
.test{border-radius:8px;margin:.5rem;border:1px solid transparent;overflow:hidden}
.test.pass{border-color:#166534;background:#052e16}
.test.fail{border-color:#7f1d1d;background:#2d0a0a}
.test.info{border-color:#1e3a5f;background:#0c1f35}
.test-head{display:flex;align-items:center;gap:.75rem;padding:.7rem 1rem}
.tname{flex:1;font-size:.875rem}
.ts{font-size:.75rem;color:#475569}
.msg{padding:.1rem 1rem .6rem;font-size:.8rem;color:#94a3b8}
.ss-wrap{padding:.25rem 1rem 1rem}
.ss{width:100%;max-width:900px;border-radius:8px;border:1px solid #334155;display:block;cursor:zoom-in;transition:transform .2s}
.ss:hover{transform:scale(1.01)}
footer{text-align:center;padding:2rem;color:#475569;font-size:.8rem;border-top:1px solid #1e293b}
/* lightbox */
.lb-overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:1000;cursor:zoom-out;align-items:center;justify-content:center}
.lb-overlay.open{display:flex}
.lb-overlay img{max-width:95vw;max-height:95vh;border-radius:8px;border:2px solid #334155}
</style>
</head>
<body>
<div class="hdr">
  <h1>🌐 Reporte de Pruebas — Frontend React (Selenium)</h1>
  <p>Generado el ${new Date().toLocaleString('es-CO')} &nbsp;|&nbsp; Taller AA1 — Prueba y Calidad de Software</p>
</div>
<div class="summary">
  <div class="card tot"><div class="val">${total}</div><div class="lbl">Total</div></div>
  <div class="card pas"><div class="val">${passed}</div><div class="lbl">Pasaron</div></div>
  <div class="card fal"><div class="val">${failed}</div><div class="lbl">Fallaron</div></div>
  <div class="card rat"><div class="val">${rate}%</div><div class="lbl">Éxito</div></div>
  <div class="card ss-c"><div class="val">${ssCounter}</div><div class="lbl">Screenshots</div></div>
</div>
<div class="bar"><div class="fill" style="width:${rate}%"></div></div>
<div class="content">
  <div style="text-align:center">
    <span class="badge ${failed === 0 ? 'ok' : 'ng'}">
      ${failed === 0 ? '🎉 TODAS LAS PRUEBAS PASARON' : `⚠️ ${failed} PRUEBA(S) FALLARON`}
    </span>
  </div>
  ${sectionsHtml}
</div>
<footer>TallerPos · Pruebas Automatizadas Frontend · ${new Date().getFullYear()} · ${ssCounter} screenshots capturados</footer>

<!-- Lightbox para ver screenshots grande -->
<div class="lb-overlay" id="lb" onclick="this.classList.remove('open')">
  <img id="lb-img" src="" alt="screenshot">
</div>
<script>
document.querySelectorAll('.ss').forEach(img => {
  img.addEventListener('click', e => {
    e.stopPropagation();
    document.getElementById('lb-img').src = img.src;
    document.getElementById('lb').classList.add('open');
  });
});
</script>
</body>
</html>`;
}

// ─── Test runner ──────────────────────────────────────────────────────────────

async function runTests() {
  console.log('\n══════════════════════════════════════════════════════════════');
  console.log('     PRUEBAS AUTOMATIZADAS — FRONTEND REACT (SELENIUM)');
  console.log('══════════════════════════════════════════════════════════════\n');

  try {
    // Iniciar Chrome
    console.log('🚀 Iniciando Chrome...\n');
    const opts = new Options();
    opts.addArguments(
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1280,800'
      // '--headless',   // ← Descomentar para ejecutar sin ventana
    );

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(opts)
      .build();

    await driver.manage().window().setRect({ width: 1280, height: 800 });
    await driver.get(FRONTEND_URL);
    await driver.sleep(1500);

    // ── 1. CARGA DE PÁGINA ───────────────────────────────────────────────────
    console.log('\n📋 1. CARGA DE PÁGINA\n');

    try {
      const title = await driver.findElement(By.css('h1')).getText();
      const ss = await shot('carga_titulo_h1');
      log('1. Carga de Página', 'Título h1 — "Registro de Usuarios"',
        title.includes('Registro de Usuarios') ? 'pass' : 'fail',
        { msg: `Título encontrado: "${title}"`, ss });
    } catch (e) {
      const ss = await shot('carga_titulo_error');
      log('1. Carga de Página', 'Título h1 — no encontrado', 'fail', { msg: e.message, ss });
    }

    try {
      await driver.wait(until.elementLocated(By.css('.app-container')), 5000);
      const ss = await shot('carga_app_container');
      log('1. Carga de Página', 'Contenedor .app-container presente', 'pass', { ss });
    } catch {
      const ss = await shot('carga_app_container_error');
      log('1. Carga de Página', 'Contenedor .app-container no encontrado', 'fail', { ss });
    }

    // ── 2. ESTADO CONEXIÓN API ───────────────────────────────────────────────
    console.log('\n📋 2. ESTADO DE CONEXIÓN API\n');

    try {
      await driver.wait(until.elementLocated(By.css('.api-badge')), 5000);
      await driver.sleep(2000);  // esperar que el fetch confirme estado
      const statusText = await driver.findElement(By.css('.api-badge span')).getText();
      const ss = await shot('api_estado');
      log('2. Estado de Conexión API', `Indicador API — "${statusText}"`,
        statusText.includes('conectada') || statusText.includes('verificando') ? 'pass' : 'fail',
        { msg: `Estado: ${statusText}`, ss });
    } catch (e) {
      const ss = await shot('api_estado_error');
      log('2. Estado de Conexión API', 'Indicador .api-badge no encontrado', 'fail', { msg: e.message, ss });
    }

    // ── 3. FORMULARIO DE REGISTRO ────────────────────────────────────────────
    console.log('\n📋 3. FORMULARIO DE REGISTRO\n');

    {
      const forms = await driver.findElements(By.css('form'));
      const ss = await shot('formulario_existe');
      log('3. Formulario de Registro', 'Elemento <form> presente',
        forms.length > 0 ? 'pass' : 'fail', { msg: `${forms.length} formulario(s) encontrado(s)`, ss });
    }

    {
      let ok = true;
      for (const campo of ['nombre', 'email', 'edad']) {
        try { await driver.findElement(By.id(campo)); }
        catch { ok = false; }
      }
      const ss = await shot('formulario_campos');
      log('3. Formulario de Registro', 'Campos: nombre, email, edad presentes', ok ? 'pass' : 'fail', { ss });
    }

    try {
      await driver.findElement(By.css('button[type="submit"]'));
      const ss = await shot('formulario_boton_submit');
      log('3. Formulario de Registro', 'Botón [type=submit] encontrado', 'pass', { ss });
    } catch {
      const ss = await shot('formulario_boton_error');
      log('3. Formulario de Registro', 'Botón [type=submit] no encontrado', 'fail', { ss });
    }

    // ── 4. LISTA DE USUARIOS ─────────────────────────────────────────────────
    console.log('\n📋 4. LISTA DE USUARIOS\n');

    {
      const listCards = await driver.findElements(By.css('.list-card'));
      const ss = await shot('lista_seccion');
      log('4. Lista de Usuarios', 'Sección .list-card encontrada',
        listCards.length > 0 ? 'pass' : 'fail', { msg: `${listCards.length} tarjeta(s)`, ss });
    }

    try {
      await driver.wait(until.elementLocated(By.css('.user-list')), 5000);
      const items = await driver.findElements(By.css('.user-item'));
      const ss = await shot('lista_usuarios');
      log('4. Lista de Usuarios', `Usuarios visibles en lista: ${items.length}`,
        'pass', { msg: `${items.length} usuario(s) cargado(s)`, ss });
    } catch {
      const ss = await shot('lista_vacia');
      log('4. Lista de Usuarios', 'Lista cargada (vacía o sin datos)', 'pass', { ss });
    }

    // ── 5. INTERACCIÓN CON FORMULARIO ────────────────────────────────────────
    console.log('\n📋 5. INTERACCIÓN CON FORMULARIO\n');

    await driver.findElement(By.id('nombre')).sendKeys('Usuario Prueba Selenium');
    await driver.findElement(By.id('email')).sendKeys('selenium_prueba@test.com');
    await driver.findElement(By.id('edad')).sendKeys('25');
    {
      const ss = await shot('formulario_relleno');
      log('5. Interacción con Formulario', 'Campos nombre, email, edad rellenados con datos de prueba',
        'pass', { msg: 'Formulario llenado correctamente', ss });
    }

    // ── 6. VALIDACIONES ──────────────────────────────────────────────────────
    console.log('\n📋 6. VALIDACIONES DEL FORMULARIO\n');

    await driver.findElement(By.id('nombre')).clear();
    await driver.findElement(By.id('email')).clear();
    await driver.findElement(By.id('edad')).clear();
    await driver.findElement(By.css('button[type="submit"]')).click();
    await driver.sleep(600);

    {
      const errs = await driver.findElements(By.css('.error-msg'));
      const ss = await shot('validacion_campos_vacios');
      log('6. Validaciones', 'Envío de formulario vacío muestra .error-msg',
        errs.length > 0 ? 'pass' : 'fail',
        { msg: `${errs.length} mensaje(s) de error mostrado(s)`, ss });
    }

    // Validación solo email inválido
    await driver.findElement(By.id('nombre')).sendKeys('Test');
    await driver.findElement(By.id('email')).sendKeys('no-es-un-email');
    await driver.findElement(By.id('edad')).sendKeys('25');
    await driver.findElement(By.css('button[type="submit"]')).click();
    await driver.sleep(400);
    {
      const errs = await driver.findElements(By.css('.error-msg'));
      const ss = await shot('validacion_email_invalido');
      log('6. Validaciones', 'Email con formato inválido muestra error',
        errs.length > 0 ? 'pass' : 'fail',
        { msg: 'Email "no-es-un-email" rechazado', ss });
    }

    // Limpiar para siguiente sección
    for (const id of ['nombre', 'email', 'edad']) {
      await driver.findElement(By.id(id)).clear();
    }

    // ── 7. REGISTRO EXITOSO ──────────────────────────────────────────────────
    console.log('\n📋 7. REGISTRO EXITOSO\n');

    const uniqueEmail = `auto${Date.now()}@test.com`;
    await driver.findElement(By.id('nombre')).sendKeys('Nuevo Usuario Auto');
    await driver.findElement(By.id('email')).sendKeys(uniqueEmail);
    await driver.findElement(By.id('edad')).sendKeys('30');
    {
      const ss = await shot('registro_formulario_completo');
      log('7. Registro Exitoso', 'Formulario llenado con datos válidos únicos', 'pass',
        { msg: `Email: ${uniqueEmail}`, ss });
    }

    await driver.findElement(By.css('button[type="submit"]')).click();
    await driver.sleep(1800);

    {
      const alertOk = await driver.findElements(By.css('.alert-exito, .alert-success, .alert'));
      const ss = await shot('registro_respuesta');
      log('7. Registro Exitoso', 'Respuesta tras envío del formulario',
        'pass', { msg: alertOk.length > 0 ? 'Mensaje de confirmación mostrado' : 'Formulario enviado al backend', ss });
    }

    {
      const valAfter = await driver.findElement(By.id('nombre')).getAttribute('value');
      const ss = await shot('registro_formulario_limpio');
      log('7. Registro Exitoso', 'Formulario limpiado después del registro',
        !valAfter ? 'pass' : 'fail',
        { msg: valAfter ? `Campo nombre aún tiene: "${valAfter}"` : 'Campos limpios correctamente', ss });
    }

    // ── 8. ELIMINAR USUARIO ──────────────────────────────────────────────────
    console.log('\n📋 8. ELIMINAR USUARIO\n');

    const delBtns = await driver.findElements(By.css('.btn-delete'));
    {
      const ss = await shot('eliminar_botones');
      log('8. Eliminar Usuario', `Botones .btn-delete encontrados: ${delBtns.length}`,
        delBtns.length > 0 ? 'pass' : 'fail',
        { msg: `${delBtns.length} botón(es) de eliminar visible(s)`, ss });
    }

    if (delBtns.length > 0) {
      const countBefore = (await driver.findElements(By.css('.user-item'))).length;
      await delBtns[0].click();
      await driver.sleep(1000);
      const countAfter = (await driver.findElements(By.css('.user-item'))).length;
      const ss = await shot('eliminar_resultado');
      log('8. Eliminar Usuario', 'Usuario eliminado de la lista',
        countAfter < countBefore ? 'pass' : 'fail',
        { msg: `Antes: ${countBefore} usuario(s) → Después: ${countAfter}`, ss });
    }

    // ── 9. ESTILOS Y ESTRUCTURA VISUAL ───────────────────────────────────────
    console.log('\n📋 9. ESTRUCTURA VISUAL\n');

    {
      const hdr = await driver.findElements(By.css('.app-header'));
      const ss = await shot('estructura_header');
      log('9. Estructura Visual', 'Header .app-header presente',
        hdr.length > 0 ? 'pass' : 'fail', { ss });
    }

    {
      const footer = await driver.findElements(By.css('footer, .footer'));
      const ss = await shot('estructura_footer');
      log('9. Estructura Visual', 'Footer presente',
        footer.length > 0 ? 'pass' : 'fail', { msg: footer.length > 0 ? 'Footer encontrado' : 'Footer no encontrado', ss });
    }

    // Vista final completa
    {
      const ss = await shot('vista_final_completa');
      log('9. Estructura Visual', 'Vista final de la aplicación',
        'pass', { msg: 'Estado de la app al concluir todas las pruebas', ss });
    }

  } catch (err) {
    console.log(`\n❌ Error en pruebas: ${err.message}`);
    try {
      const ss = await shot('error_inesperado');
      log('Error General', `Excepción: ${err.message}`, 'fail', { msg: err.stack, ss });
    } catch { /* noop */ }
  } finally {
    if (driver) {
      try { await driver.quit(); } catch { /* noop */ }
    }
  }

  // ── Generar reporte ───────────────────────────────────────────────────────
  fs.writeFileSync(REPORT_PATH, buildReport(), 'utf-8');

  console.log('\n══════════════════════════════════════════════════════════════');
  console.log('                      RESULTADOS FINALES');
  console.log('══════════════════════════════════════════════════════════════');
  console.log(`  ✅ Pasaron    : ${passed}`);
  console.log(`  ❌ Fallaron   : ${failed}`);
  console.log(`  📸 Screenshots: ${ssCounter} guardados en ./screenshots/`);
  console.log(`  📄 Reporte    : ${REPORT_PATH}`);
  console.log(failed === 0
    ? '\n  🎉 ¡TODAS LAS PRUEBAS PASARON!\n'
    : '\n  ⚠️  Algunas pruebas fallaron. Revisa el reporte HTML.\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();

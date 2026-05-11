/**
 * PRUEBAS AUTOMATIZADAS - BACKEND API REST
 * Taller AA1 — Prueba y Calidad de Software
 *
 * Genera un reporte HTML detallado con cada request/response documentado.
 * Ejecutar: node tests/test.js
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const BASE_URL      = 'http://localhost:3001';
const REPORT_PATH   = path.join(__dirname, '..', 'test-report-backend.html');

// ─── HTTP helper ─────────────────────────────────────────────────────────────

function makeRequest(urlPath, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlPath, BASE_URL);
    const options = {
      hostname: url.hostname,
      port:     url.port,
      path:     url.pathname,
      method,
      headers:  { 'Content-Type': 'application/json' },
    };

    const t0  = Date.now();
    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', chunk => (raw += chunk));
      res.on('end', () => {
        const duration = Date.now() - t0;
        try {
          resolve({ status: res.statusCode, data: JSON.parse(raw), duration, raw });
        } catch {
          resolve({ status: res.statusCode, data: raw, duration, raw });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ─── Result collector ────────────────────────────────────────────────────────

const results = [];
let passed = 0;
let failed = 0;

function log(section, name, status, details = {}) {
  results.push({ section, name, status, details, ts: new Date().toISOString() });
  const icon = status === 'pass' ? '✅' : status === 'fail' ? '❌' : 'ℹ️';
  console.log(`  ${icon} ${name}`);
  if (details.req) console.log(`     → ${details.req.method} ${details.req.path}`);
  if (details.res) console.log(`     ← HTTP ${details.res.status}  (${details.res.duration}ms)`);
  if (status === 'pass') passed++;
  else if (status === 'fail') failed++;
}

// ─── HTML Report generator ───────────────────────────────────────────────────

function buildReport() {
  const total    = passed + failed;
  const rate     = total > 0 ? Math.round((passed / total) * 100) : 0;

  // group by section
  const sections = {};
  results.forEach(r => {
    if (!sections[r.section]) sections[r.section] = [];
    sections[r.section].push(r);
  });

  const sectionsHtml = Object.entries(sections).map(([sec, tests]) => {
    const secPassed = tests.filter(t => t.status === 'pass').length;
    const secFailed = tests.filter(t => t.status === 'fail').length;

    const testsHtml = tests.map(t => {
      const cls  = t.status === 'pass' ? 'pass' : t.status === 'fail' ? 'fail' : 'info';
      const icon = t.status === 'pass' ? '✅' : t.status === 'fail' ? '❌' : 'ℹ️';

      const reqHtml = t.details.req ? `
        <div class="block">
          <span class="pill req">${t.details.req.method}</span>
          <code>${t.details.req.path}</code>
          ${t.details.req.body ? `<pre>${escHtml(JSON.stringify(t.details.req.body, null, 2))}</pre>` : ''}
        </div>` : '';

      const resHtml = t.details.res ? `
        <div class="block">
          <span class="pill ${t.details.res.status < 400 ? 'ok' : 'err'}">${t.details.res.status}</span>
          <span class="dur">${t.details.res.duration}ms</span>
          ${t.details.res.data ? `<pre>${escHtml(JSON.stringify(t.details.res.data, null, 2))}</pre>` : ''}
        </div>` : '';

      const msgHtml = t.details.msg ? `<div class="msg">${t.details.msg}</div>` : '';

      return `
        <div class="test ${cls}">
          <div class="test-head">
            <span>${icon}</span>
            <span class="test-name">${t.name}</span>
            <span class="ts">${new Date(t.ts).toLocaleTimeString('es-CO')}</span>
          </div>
          ${reqHtml}${resHtml}${msgHtml}
        </div>`;
    }).join('');

    return `
      <div class="section">
        <div class="sec-head">
          <h2>${sec}</h2>
          <span class="pass-pill">${secPassed} ✅</span>
          <span class="fail-pill">${secFailed} ❌</span>
        </div>
        ${testsHtml}
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reporte Backend — API REST</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',system-ui,sans-serif;background:#0f172a;color:#e2e8f0;min-height:100vh}
.hdr{background:linear-gradient(135deg,#1e3a5f,#0f172a);border-bottom:1px solid #334155;padding:2rem 2.5rem}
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
.bar{height:6px;background:#1e293b}
.fill{height:100%;background:linear-gradient(90deg,#4ade80,#22d3ee)}
.content{padding:2rem 2.5rem;max-width:1100px;margin:0 auto}
.badge{display:inline-flex;align-items:center;gap:.5rem;padding:.5rem 1.2rem;border-radius:20px;font-weight:700;margin-bottom:1.5rem}
.badge.ok{background:#052e16;color:#4ade80;border:1px solid #166534}
.badge.ng{background:#2d0a0a;color:#f87171;border:1px solid #7f1d1d}
.section{background:#1e293b;border-radius:12px;border:1px solid #334155;margin-bottom:1.5rem;overflow:hidden}
.sec-head{display:flex;align-items:center;gap:.75rem;padding:1rem 1.5rem;background:#0f172a;border-bottom:1px solid #334155}
.sec-head h2{flex:1;font-size:.95rem;color:#60a5fa;font-weight:600}
.pass-pill{font-size:.8rem;color:#4ade80;font-weight:700}
.fail-pill{font-size:.8rem;color:#f87171;font-weight:700}
.test{border-radius:8px;margin:.5rem;border:1px solid transparent;overflow:hidden}
.test.pass{border-color:#166534;background:#052e16}
.test.fail{border-color:#7f1d1d;background:#2d0a0a}
.test.info{border-color:#1e3a5f;background:#0c1f35}
.test-head{display:flex;align-items:center;gap:.75rem;padding:.7rem 1rem}
.test-name{flex:1;font-size:.875rem}
.ts{font-size:.75rem;color:#475569}
.block{padding:.25rem 1rem .75rem;border-top:1px solid rgba(255,255,255,.05)}
.pill{display:inline-block;padding:.15rem .55rem;border-radius:5px;font-size:.75rem;font-weight:700;margin-right:.5rem}
.pill.req{background:#1e3a5f;color:#60a5fa}
.pill.ok{background:#052e16;color:#4ade80}
.pill.err{background:#2d0a0a;color:#f87171}
.dur{font-size:.75rem;color:#facc15;background:#1a1200;padding:.1rem .4rem;border-radius:4px}
pre{background:#060d1a;border:1px solid #1e293b;border-radius:6px;padding:.75rem;font-size:.75rem;color:#a5f3fc;margin-top:.5rem;overflow-x:auto;white-space:pre-wrap;max-height:200px;overflow-y:auto}
code{background:#0f172a;padding:.15rem .4rem;border-radius:4px;font-size:.82rem;color:#c4b5fd}
.msg{padding:.25rem 1rem .75rem;font-size:.8rem;color:#94a3b8}
footer{text-align:center;padding:2rem;color:#475569;font-size:.8rem;border-top:1px solid #1e293b}
</style>
</head>
<body>
<div class="hdr">
  <h1>🧪 Reporte de Pruebas — Backend API REST</h1>
  <p>Generado el ${new Date().toLocaleString('es-CO')} &nbsp;|&nbsp; Taller AA1 — Prueba y Calidad de Software</p>
</div>
<div class="summary">
  <div class="card tot"><div class="val">${total}</div><div class="lbl">Total</div></div>
  <div class="card pas"><div class="val">${passed}</div><div class="lbl">Pasaron</div></div>
  <div class="card fal"><div class="val">${failed}</div><div class="lbl">Fallaron</div></div>
  <div class="card rat"><div class="val">${rate}%</div><div class="lbl">Éxito</div></div>
</div>
<div class="bar"><div class="fill" style="width:${rate}%"></div></div>
<div class="content">
  <div style="text-align:center">
    <span class="badge ${failed === 0 ? 'ok' : 'ng'}">
      ${failed === 0 ? '🎉 TODAS LAS PRUEBAS PASARON' : `⚠️  ${failed} PRUEBA(S) FALLARON`}
    </span>
  </div>
  ${sectionsHtml}
</div>
<footer>TallerPos · Pruebas Automatizadas Backend · ${new Date().getFullYear()}</footer>
</body>
</html>`;
}

function escHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ─── Test runner ─────────────────────────────────────────────────────────────

async function runTests() {
  let createdId = null;

  console.log('\n══════════════════════════════════════════════════════════════');
  console.log('        PRUEBAS AUTOMATIZADAS — BACKEND API REST');
  console.log('══════════════════════════════════════════════════════════════\n');

  try {
    // ── 1. Verificación del servidor ─────────────────────────────────────────
    console.log('\n📋 1. VERIFICACIÓN DEL SERVIDOR\n');

    const root = await makeRequest('/');
    log('1. Verificación del Servidor', 'GET / — Servidor activo',
      root.status === 200 && root.data.message ? 'pass' : 'fail',
      { req: { method: 'GET', path: '/' }, res: { status: root.status, duration: root.duration, data: root.data } });

    // ── 2. Listar usuarios ────────────────────────────────────────────────────
    console.log('\n📋 2. LISTAR USUARIOS (GET)\n');

    const lista = await makeRequest('/api/usuarios');
    log('2. Listar Usuarios', 'GET /api/usuarios — Lista completa',
      lista.status === 200 && lista.data.success ? 'pass' : 'fail',
      { req: { method: 'GET', path: '/api/usuarios' }, res: { status: lista.status, duration: lista.duration, data: { success: lista.data.success, total: lista.data.total } } });

    const porId = await makeRequest('/api/usuarios/1');
    log('2. Listar Usuarios', 'GET /api/usuarios/1 — Por ID existente',
      porId.status === 200 && porId.data.success ? 'pass' : 'fail',
      { req: { method: 'GET', path: '/api/usuarios/1' }, res: { status: porId.status, duration: porId.duration, data: porId.data } });

    const noExiste = await makeRequest('/api/usuarios/9999');
    log('2. Listar Usuarios', 'GET /api/usuarios/9999 — ID inexistente → 404',
      noExiste.status === 404 ? 'pass' : 'fail',
      { req: { method: 'GET', path: '/api/usuarios/9999' }, res: { status: noExiste.status, duration: noExiste.duration, data: noExiste.data } });

    // ── 3. Crear usuarios ─────────────────────────────────────────────────────
    console.log('\n📋 3. CREAR USUARIOS (POST)\n');

    const nuevo = { nombre: 'Test Selenium', email: `selenium${Date.now()}@test.com`, edad: 25 };
    const create = await makeRequest('/api/usuarios', 'POST', nuevo);
    if (create.status === 201 && create.data.success) createdId = create.data.data.id;
    log('3. Crear Usuarios', 'POST /api/usuarios — Datos válidos → 201',
      create.status === 201 && create.data.success ? 'pass' : 'fail',
      { req: { method: 'POST', path: '/api/usuarios', body: nuevo }, res: { status: create.status, duration: create.duration, data: create.data } });

    const dup = await makeRequest('/api/usuarios', 'POST', { nombre: 'Otro', email: 'ana@correo.com', edad: 30 });
    log('3. Crear Usuarios', 'POST — Email duplicado → 409',
      dup.status === 409 ? 'pass' : 'fail',
      { req: { method: 'POST', path: '/api/usuarios', body: { nombre: 'Otro', email: 'ana@correo.com', edad: 30 } }, res: { status: dup.status, duration: dup.duration, data: dup.data } });

    // ── 4. Validaciones de entrada ────────────────────────────────────────────
    console.log('\n📋 4. VALIDACIONES DE ENTRADA\n');

    const validaciones = [
      { nombre: 'Nombre vacío → 400',      body: { nombre: '',              email: 'test@test.com', edad: 20  }, exp: 400 },
      { nombre: 'Email inválido → 400',    body: { nombre: 'Test',          email: 'no-es-email',   edad: 20  }, exp: 400 },
      { nombre: 'Email sin @ → 400',       body: { nombre: 'Test',          email: 'sinemail.com',  edad: 20  }, exp: 400 },
      { nombre: 'Edad < 1 → 400',          body: { nombre: 'Test',          email: 'test@test.com', edad: 0   }, exp: 400 },
      { nombre: 'Edad > 120 → 400',        body: { nombre: 'Test',          email: 'test@test.com', edad: 150 }, exp: 400 },
      { nombre: 'Campos faltantes → 400',  body: { nombre: 'Solo nombre'                                      }, exp: 400 },
    ];

    for (const v of validaciones) {
      const r = await makeRequest('/api/usuarios', 'POST', v.body);
      log('4. Validaciones de Entrada', `POST — ${v.nombre}`,
        r.status === v.exp ? 'pass' : 'fail',
        { req: { method: 'POST', path: '/api/usuarios', body: v.body }, res: { status: r.status, duration: r.duration, data: r.data } });
    }

    // ── 5. Actualizar usuarios ────────────────────────────────────────────────
    console.log('\n📋 5. ACTUALIZAR USUARIOS (PUT)\n');

    const updBody = { nombre: 'Ana Garcia Actualizada', email: 'ana@correo.com', edad: 28 };
    const upd = await makeRequest('/api/usuarios/1', 'PUT', updBody);
    log('5. Actualizar Usuarios', 'PUT /api/usuarios/1 — Datos válidos → 200',
      upd.status === 200 && upd.data.success ? 'pass' : 'fail',
      { req: { method: 'PUT', path: '/api/usuarios/1', body: updBody }, res: { status: upd.status, duration: upd.duration, data: upd.data } });

    const updNo = await makeRequest('/api/usuarios/9999', 'PUT', { nombre: 'X', email: 'x@x.com', edad: 25 });
    log('5. Actualizar Usuarios', 'PUT /api/usuarios/9999 — ID inexistente → 404',
      updNo.status === 404 ? 'pass' : 'fail',
      { req: { method: 'PUT', path: '/api/usuarios/9999' }, res: { status: updNo.status, duration: updNo.duration, data: updNo.data } });

    // ── 6. Eliminar usuarios ──────────────────────────────────────────────────
    console.log('\n📋 6. ELIMINAR USUARIOS (DELETE)\n');

    if (createdId) {
      const del = await makeRequest(`/api/usuarios/${createdId}`, 'DELETE');
      log('6. Eliminar Usuarios', `DELETE /api/usuarios/${createdId} — Existente → 200`,
        del.status === 200 && del.data.success ? 'pass' : 'fail',
        { req: { method: 'DELETE', path: `/api/usuarios/${createdId}` }, res: { status: del.status, duration: del.duration, data: del.data } });
    }

    const delNo = await makeRequest('/api/usuarios/9999', 'DELETE');
    log('6. Eliminar Usuarios', 'DELETE /api/usuarios/9999 — ID inexistente → 404',
      delNo.status === 404 ? 'pass' : 'fail',
      { req: { method: 'DELETE', path: '/api/usuarios/9999' }, res: { status: delNo.status, duration: delNo.duration, data: delNo.data } });

    // ── 7. Integridad de respuestas ───────────────────────────────────────────
    console.log('\n📋 7. VERIFICACIÓN DE INTEGRIDAD\n');

    const listaFinal = await makeRequest('/api/usuarios');
    const u0 = listaFinal.data.data?.[0];
    log('7. Integridad', 'Estructura de usuario: id, nombre, email, edad',
      u0 && u0.id && u0.nombre && u0.email && u0.edad ? 'pass' : 'fail',
      { res: { status: listaFinal.status, duration: listaFinal.duration, data: u0 } });

    log('7. Integridad', 'GET /api/usuarios retorna un Array',
      Array.isArray(listaFinal.data.data) ? 'pass' : 'fail',
      { res: { status: listaFinal.status, duration: listaFinal.duration, data: { esArray: Array.isArray(listaFinal.data.data), longitud: listaFinal.data.data?.length } } });

  } catch (err) {
    log('Error', `Excepción inesperada: ${err.message}`, 'fail', { msg: err.stack });
  }

  // ── Generate report ───────────────────────────────────────────────────────
  fs.writeFileSync(REPORT_PATH, buildReport(), 'utf-8');

  console.log('\n══════════════════════════════════════════════════════════════');
  console.log('                      RESULTADOS FINALES');
  console.log('══════════════════════════════════════════════════════════════');
  console.log(`  ✅ Pasaron : ${passed}`);
  console.log(`  ❌ Fallaron: ${failed}`);
  console.log(`  📊 Total   : ${passed + failed}`);
  console.log(`\n  📄 Reporte : ${REPORT_PATH}`);
  console.log(failed === 0
    ? '\n  🎉 ¡TODAS LAS PRUEBAS PASARON!\n'
    : '\n  ⚠️  Algunas pruebas fallaron. Revisa el reporte HTML.\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();

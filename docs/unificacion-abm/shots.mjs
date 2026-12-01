// Capturas de la app local (escritorio 1440 y mobile 390).
// Uso: SHOTS_PASSWORD=<password del seed dev> node docs/unificacion-abm/shots.mjs <dir-salida>
// Requiere vite en :5173 (con VITE_TURNSTILE_ENABLED=false) y backend en :8080 con el seed de dev.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const require = createRequire('/Users/giannitie/Documents/ShipGo/web-frontend/package.json');
const { chromium } = require('playwright');

const BASE = 'http://localhost:5173';
const OUT = process.argv[2] ?? './capturas';
const ROUTES = {
  'envios-lista': '/envios',
  'envios-detalle': '/envios/1',
  'viajes-lista': '/viajes',
  'viajes-detalle': '/viajes/1',
  'usuarios-lista': '/usuarios',
  'usuarios-detalle': '/usuarios/1',
  'vehiculos-lista': '/vehiculos',
  'vehiculos-detalle': '/vehiculos/1',
  'mantenimientos-lista': '/mantenimientos',
  'mantenimientos-detalle': '/mantenimientos/1',
  'marcas-lista': '/catalogo-vehiculos/marcas',
  'modelos-lista': '/catalogo-vehiculos/modelos',
};
const VIEWPORTS = {
  d: { viewport: { width: 1440, height: 900 } },
  m: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const [suffix, opts] of Object.entries(VIEWPORTS)) {
  const context = await browser.newContext({ ...opts, locale: 'es-AR', colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto(`${BASE}/login`);
  await page.locator('input').first().fill('admin');
  await page.locator('input[type="password"]').fill(process.env.SHOTS_PASSWORD);
  await page.waitForTimeout(1500);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20000 });
  let mantenimientoId;
  page.on('response', async (res) => {
    if (!/\/api\/mantenimiento/i.test(res.url())) return;
    const body = await res.json().catch(() => null);
    const first = (body?.content ?? body?.data ?? body)?.[0];
    if (first?.id) mantenimientoId = first.id;
  });
  for (let [name, route] of Object.entries(ROUTES)) {
    if (name === 'mantenimientos-detalle' && mantenimientoId) route = `/mantenimientos/${mantenimientoId}`;
    // Navegación del lado del cliente para no perder la sesión.
    await page.evaluate((r) => {
      window.history.pushState({}, '', r);
    }, route);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${OUT}/${name}-${suffix}.png`, fullPage: true });
    const info = await page.evaluate(() => ({
      path: window.location.pathname,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      height: document.documentElement.scrollHeight,
    }));
    console.log(suffix, name, JSON.stringify(info));
  }
  await context.close();
}
await browser.close();

// Run against an existing production build: node scripts/check-particles.mjs <chrome-headless-shell>
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { createServer } from 'node:net';

const chrome = process.argv[2];
assert(chrome, 'Pass the path to chrome-headless-shell');
const dir = await mkdtemp(join(tmpdir(), 'portfolio-particles-'));
console.log(`Screenshots: ${dir}`);
const probe = createServer().listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = String(probe.address().port);
await new Promise(resolve => probe.close(resolve));
const url = process.argv[3] ?? `http://127.0.0.1:${port}`;
const preview = process.argv[3] ? null : spawn('pnpm', ['preview', '--host', '127.0.0.1', '--port', port], { detached: true, stdio: 'inherit' });
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(check, message) {
  for (let i = 0; i < 100; i++) {
    const result = await check();
    if (result) return result;
    await sleep(100);
  }
  throw new Error(message);
}

async function visit(name, address, reduced, check) {
  const browser = spawn(chrome, ['--remote-debugging-port=0', '--window-size=1440,900', '--no-sandbox',
    '--disable-background-networking', '--run-all-compositor-stages-before-draw',
    `--user-data-dir=${join(dir, name + '-profile')}`,
    ...(reduced ? ['--force-prefers-reduced-motion'] : []), 'about:blank']);
  let socket;
  try {
    let startup = '';
    browser.stderr.on('data', data => { startup += data; });
    const [, endpoint] = await waitFor(() => startup.match(/DevTools listening on (ws:\/\/[^/]+)/), 'DevTools did not start');
    const tabs = await (await fetch(endpoint.replace('ws:', 'http:') + '/json/list')).json();
    socket = new WebSocket(tabs.find(tab => tab.type === 'page').webSocketDebuggerUrl);
    await once(socket, 'open');
    const pending = new Map(), errors = [];
    socket.addEventListener('message', ({ data }) => {
      const { id, result, error, method, params } = JSON.parse(data);
      if (id) {
        const { resolve, reject } = pending.get(id);
        pending.delete(id);
        if (error) reject(error); else resolve(result);
      }
      if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails);
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') errors.push(params.args);
      if (method === 'Log.entryAdded' && params.entry.level === 'error') errors.push(params.entry.text);
    });
    let id = 0;
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true });
      assert(!exceptionDetails, JSON.stringify(exceptionDetails));
      return result.value;
    };
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Page.enable');
    // Keep random stipple and free-dot outliers reproducible across test runs.
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `{
      let seed = 42;
      Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    }` });
    await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: address });
    await waitFor(() => evaluate('document.readyState === "complete" && !!document.querySelector("#field")'), 'Page did not load');
    assert.equal(await evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'), reduced);
    const stats = () => evaluate(`(() => {
      const c = document.querySelector('#field'), { width: w, height: h } = c;
      const d = c.getContext('2d').getImageData(0, 0, w, h).data;
      const xs = new Uint32Array(w), ys = new Uint32Array(h);
      let n = 0, sum = 0, right = 0;
      for (let i = 0; i < w*h; i++) if (d[i*4+3] > 95) {
        const x = i % w, y = Math.floor(i/w);
        n++; sum += Math.hypot(x-w*.56, y-h*.36);
        xs[x]++; ys[y]++;
        if (x > w*.71 && y < h*.43) right++;
      }
      // A few coincident free dots can exceed the opacity threshold; trim their outliers.
      const edge = (axis, p) => {
        let acc = 0;
        return axis.findIndex(count => (acc += count) > n * p);
      };
      return { n, radius: Math.round(sum/n), minX: edge(xs, .002), maxX: edge(xs, .998),
        minY: edge(ys, .002), maxY: edge(ys, .998), right };
    })()`);
    await sleep(2200);
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(join(dir, name + '.png'), Buffer.from(data, 'base64'));
    const initial = await stats();
    console.log(name, initial);
    assert(initial.n > 1000 && initial.right > 80, `${name}: stippled logo, including the right T tip, must be visible`);
    if (check) await check(evaluate, stats, initial);
    assert.deepEqual(errors, [], `${name}: browser errors`);
    return initial;
  } finally {
    socket?.close();
    browser.kill();
  }
}

try {
  await waitFor(() => fetch(url).then(r => r.ok, () => false), 'Preview failed to start');
  const reference = pathToFileURL('design/portfolio-starbhein/01-resaca-rail-sectores.html').href;
  const art = await visit('artboard', reference, false);
  const site = await visit('site', url, false, async (evalPage, stats, initial) => {
    await evalPage('window.scrollTo({top:600,behavior:"instant"})');
    await sleep(1500);
    const burst = await stats();
    console.log('burst', burst);
    assert(burst.radius > initial.radius * 1.5, 'Scroll must expand particles radially');
    await evalPage('window.scrollTo({top:0,behavior:"instant"})');
    const regroup = await waitFor(async () => {
      const sample = await stats();
      return Math.abs(sample.radius - initial.radius) < 8 && sample.n > initial.n * .85 && sample;
    }, 'Particles must regroup');
    console.log('regroup', regroup);
    await evalPage('document.querySelector("button[data-sector=rendimiento]").click()');
    const word = await waitFor(async () => {
      const sample = await stats();
      const width = sample.maxX - sample.minX;
      return width > initial.maxX - initial.minX + 80 && width < 780 &&
        sample.minY > 110 && sample.maxY < 410 && sample;
    }, 'Sector must morph to the wider PERF word');
    console.log('PERF', word);
    assert.equal(await evalPage('document.querySelector("#hero-go").textContent.trim().replace(/\\s+/g," ")'), 'Ver los 3 proyectos de rendimiento↓');
    await waitFor(() => evalPage('document.querySelector("#hero-lede").textContent.startsWith("Mido antes de optimizar")'), 'Lede did not swap');
    assert.equal(await evalPage('document.querySelectorAll("#list article:not([hidden])").length'), 3);
    await evalPage('document.querySelector("button[data-sector=todos]").click()');
    assert.equal(await evalPage('document.querySelectorAll("#list article:not([hidden])").length'), 6);
    assert(await evalPage('document.querySelector("#hero-go").hidden'));
    await waitFor(async () => {
      const sample = await stats();
      return Math.abs(sample.maxX - initial.maxX) < 8 && Math.abs(sample.minX - initial.minX) < 8;
    }, 'Todos did not restore the logo');
  });
  for (const edge of ['minX', 'maxX', 'minY', 'maxY']) {
    const tolerance = edge === 'minX' ? 14 : 8; // The sparse lower-left tail is sensitive to a few pixels.
    assert(Math.abs(art[edge] - site[edge]) <= tolerance, `Artboard/logo extent: ${edge}`);
  }
  await visit('site-reduced', url, true, async (evalPage, stats, initial) => {
    await evalPage('window.scrollTo({top:600,behavior:"instant"})');
    await sleep(400);
    assert.deepEqual(await stats(), initial, 'Reduced motion keeps the logo static on scroll');
  });
  console.log('Passed: artboard bounds, right T tip, burst, regroup, PERF/filter, reduced motion, no console errors');
} finally {
  if (preview && preview.exitCode === null) process.kill(-preview.pid, 'SIGTERM');
}

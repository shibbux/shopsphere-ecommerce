/**
 * ShopSphere RUN verification — proves the app actually runs end to end.
 *
 * Unlike the smoke test (which mounts the Express app in-process), this
 * script starts the REAL server (`node server.js`) and the REAL seeder
 * (`node seeder.js`) as child processes against a throwaway in-memory
 * MongoDB, then verifies behaviour over HTTP. It also builds the client
 * and serves it with `vite preview` to confirm the production bundle loads.
 *
 * Run: node test/run-check.js   (from the server/ folder)
 */
const path = require('path');
const { spawn } = require('child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

const SERVER_DIR = path.join(__dirname, '..');
const CLIENT_DIR = path.join(SERVER_DIR, '..', 'client');
const API_PORT = 5055;
const PREVIEW_PORT = 4174;
const API = `http://127.0.0.1:${API_PORT}`;
const WEB = `http://127.0.0.1:${PREVIEW_PORT}`;

let passed = 0;
let failed = 0;
function check(name, condition, extra = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL  ${name}${extra ? ` — ${extra}` : ''}`);
  }
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, out }));
  });
}

function startLongRunning(cmd, args, opts = {}) {
  const child = spawn(cmd, args, { ...opts });
  child.output = '';
  child.stdout.on('data', (d) => (child.output += d));
  child.stderr.on('data', (d) => (child.output += d));
  return child;
}

async function waitForHttp(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch (_) {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const apiReq = async (urlPath, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${API}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    /* no JSON body */
  }
  return { status: res.status, data };
};

(async () => {
  let mongod;
  let serverProc;
  let previewProc;
  try {
    console.log('\n--- Run check: starting in-memory MongoDB ---');
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri('shopsphere_runcheck');
    const env = {
      ...process.env,
      MONGO_URI: uri,
      JWT_SECRET: 'run_check_secret',
      PORT: String(API_PORT),
    };

    console.log('--- Run check: running the real seeder (node seeder.js) ---');
    const seed = await run('node', ['seeder.js'], { cwd: SERVER_DIR, env });
    check('Seeder exits successfully', seed.code === 0, seed.out.trim().split('\n').pop());
    check('Seeder reports the demo accounts', /demo@shopsphere\.dev/.test(seed.out));

    console.log('--- Run check: starting the real server (node server.js) ---');
    serverProc = startLongRunning('node', ['server.js'], { cwd: SERVER_DIR, env });
    await waitForHttp(`${API}/api/health`);
    check('Real server process is up and serving HTTP', true);

    const health = await apiReq('/api/health');
    check('GET /api/health -> 200 status ok', health.status === 200 && health.data.status === 'ok');

    const login = await apiReq('/api/auth/login', {
      method: 'POST',
      body: { email: 'demo@shopsphere.dev', password: 'demo1234' },
    });
    check(
      'Demo login (demo@shopsphere.dev) -> 200 + token',
      login.status === 200 && Boolean(login.data.token),
      `got ${login.status}`
    );
    const demoToken = login.data.token;

    const adminLogin = await apiReq('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@shopsphere.dev', password: 'admin123' },
    });
    check(
      'Admin login (admin@shopsphere.dev) -> 200 + isAdmin',
      adminLogin.status === 200 && adminLogin.data.isAdmin === true,
      `got ${adminLogin.status}`
    );

    const seedCount = require('../data/products').length;
    const products = await apiReq('/api/products?limit=50');
    check(
      `GET /api/products -> the ${seedCount} seeded products`,
      products.status === 200 && products.data.total === seedCount,
      `total=${products.data && products.data.total}`
    );

    // Wishlist flow with the demo token
    const pid = products.data.products[0]._id;
    const wAdd = await apiReq(`/api/wishlist/${pid}`, { method: 'POST', token: demoToken });
    check(
      'Wishlist add -> product saved',
      (wAdd.status === 201 || wAdd.status === 200) && wAdd.data.some((p) => p._id === pid),
      `got ${wAdd.status}`
    );
    const wList = await apiReq('/api/wishlist', { token: demoToken });
    check(
      'Wishlist list -> contains the product',
      wList.status === 200 && wList.data.some((p) => p._id === pid)
    );
    const wRemove = await apiReq(`/api/wishlist/${pid}`, { method: 'DELETE', token: demoToken });
    check(
      'Wishlist remove -> product gone',
      wRemove.status === 200 && !wRemove.data.some((p) => p._id === pid)
    );

    console.log('--- Run check: building the client (npm run build) ---');
    const build = await run('npm', ['run', 'build'], { cwd: CLIENT_DIR });
    check('Client production build succeeds', build.code === 0, build.out.trim().split('\n').pop());

    console.log('--- Run check: serving the build with vite preview ---');
    previewProc = startLongRunning(
      path.join(CLIENT_DIR, 'node_modules', '.bin', 'vite'),
      ['preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
      { cwd: CLIENT_DIR }
    );
    const homeRes = await waitForHttp(`${WEB}/`);
    const html = await homeRes.text();
    check('vite preview serves / with HTTP 200', homeRes.status === 200);
    check(
      'Served page has the app root element and ShopSphere title',
      html.includes('id="root"') && /<title>ShopSphere/.test(html)
    );
    check(
      'Served page carries the meta description + favicon',
      html.includes('name="description"') && html.includes('rel="icon"')
    );
  } catch (err) {
    failed += 1;
    console.error('FAIL  run check crashed:', err.message);
    if (serverProc) console.error('--- server output ---\n', serverProc.output);
    if (previewProc) console.error('--- preview output ---\n', previewProc.output);
  } finally {
    if (previewProc) previewProc.kill('SIGTERM');
    if (serverProc) serverProc.kill('SIGTERM');
    if (mongod) await mongod.stop();
  }

  console.log(`\nRun check summary: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  process.exit(failed > 0 ? 1 : 0);
})();

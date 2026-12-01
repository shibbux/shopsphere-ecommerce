/**
 * ShopSphere API smoke test — plain Node, no test framework.
 * Boots an in-memory MongoDB, seeds data, starts the Express app on an
 * ephemeral port and asserts the core API behaviour with global fetch.
 * Run: npm test
 */
process.env.JWT_SECRET = 'smoke_test_secret';
process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const User = require('../models/User');
const Product = require('../models/Product');
const seedProducts = require('../data/products');
const app = require('../server');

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

let base;
const req = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(`${base}${path}`, {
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
  let server;
  try {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    // Seed: an admin (created directly in DB) + the product catalogue
    const admin = await User.create({
      name: 'Smoke Admin',
      email: 'admin@smoke.test',
      password: 'admin123',
      isAdmin: true,
    });
    await Product.insertMany(seedProducts.map((p) => ({ ...p, user: admin._id })));

    server = app.listen(0);
    await new Promise((resolve) => server.on('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
    console.log(`\nSmoke test running against ${base}\n`);

    // 1. Health / root route
    const root = await req('/');
    check('GET / returns 200 with status ok', root.status === 200 && root.data.status === 'ok');

    // 2. Register -> 201 + token
    const reg = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Test User', email: 'test@smoke.test', password: 'test1234' },
    });
    check('POST /api/auth/register returns 201', reg.status === 201, `got ${reg.status}`);
    check('Register response includes a JWT token', Boolean(reg.data && reg.data.token));
    const userToken = reg.data.token;

    // 3. Login -> 200
    const login = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'test@smoke.test', password: 'test1234' },
    });
    check('POST /api/auth/login returns 200 with token', login.status === 200 && Boolean(login.data.token));

    // 4. Product list -> seeded count > 0
    const list = await req('/api/products?limit=50');
    check(
      'GET /api/products returns the seeded products',
      list.status === 200 && list.data.total === seedProducts.length && list.data.products.length > 0,
      `total=${list.data && list.data.total}`
    );

    // 5. Search filter works
    const search = await req('/api/products?keyword=headphones');
    check(
      'GET /api/products?keyword=headphones filters by name',
      search.status === 200 &&
        search.data.products.length >= 1 &&
        search.data.products.every((p) => /headphones/i.test(p.name))
    );

    // 5b. Category filter works
    const cat = await req('/api/products?category=Books&limit=50');
    check(
      'GET /api/products?category=Books filters by category',
      cat.status === 200 && cat.data.products.length >= 1 && cat.data.products.every((p) => p.category === 'Books')
    );

    // 6. Create order with token -> 201
    const productId = list.data.products[0]._id;
    const order = await req('/api/orders', {
      method: 'POST',
      token: userToken,
      body: {
        orderItems: [{ product: productId, qty: 2 }],
        shippingAddress: { address: '12 Test Lane', city: 'Faridabad', postalCode: '121001', country: 'India' },
        paymentMethod: 'MockPay',
      },
    });
    check('POST /api/orders with token returns 201', order.status === 201, `got ${order.status}`);
    check(
      'Order total is computed server-side',
      order.status === 201 && order.data.totalPrice > 0 && order.data.orderItems.length === 1
    );

    // 6b. Mark order paid (mock)
    if (order.data && order.data._id) {
      const paid = await req(`/api/orders/${order.data._id}/pay`, { method: 'PUT', token: userToken });
      check('PUT /api/orders/:id/pay marks the order paid', paid.status === 200 && paid.data.isPaid === true);
    } else {
      check('PUT /api/orders/:id/pay marks the order paid', false, 'no order id from create');
    }

    // 7. Protected route without token -> 401
    const noAuth = await req('/api/orders/myorders');
    check('GET /api/orders/myorders without token returns 401', noAuth.status === 401, `got ${noAuth.status}`);

    // 8. Admin-only route with non-admin token -> 403
    const forbidden = await req('/api/users', { token: userToken });
    check('GET /api/users with non-admin token returns 403', forbidden.status === 403, `got ${forbidden.status}`);

    // 9. Admin positive check: admin token can list users + create a product
    const adminLogin = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@smoke.test', password: 'admin123' },
    });
    const users = await req('/api/users', { token: adminLogin.data.token });
    check('GET /api/users with admin token returns 200', users.status === 200 && Array.isArray(users.data));

    const created = await req('/api/products', {
      method: 'POST',
      token: adminLogin.data.token,
      body: { name: 'Smoke Test Gadget', price: 999, category: 'Electronics', countInStock: 5 },
    });
    check('POST /api/products with admin token returns 201', created.status === 201, `got ${created.status}`);

    // 10. Post a review -> 201 and average rating updates
    const review = await req(`/api/products/${productId}/reviews`, {
      method: 'POST',
      token: userToken,
      body: { rating: 5, comment: 'Excellent quality, fast delivery.' },
    });
    check('POST /api/products/:id/reviews returns 201', review.status === 201, `got ${review.status}`);
    check(
      'Review updates average rating + numReviews',
      review.status === 201 && review.data.rating === 5 && review.data.numReviews === 1
    );

    // 11. Wishlist: add -> list -> remove (and 401 without a token)
    const wishAdd = await req(`/api/wishlist/${productId}`, { method: 'POST', token: userToken });
    check(
      'POST /api/wishlist/:productId adds the product',
      (wishAdd.status === 201 || wishAdd.status === 200) &&
        Array.isArray(wishAdd.data) &&
        wishAdd.data.some((p) => p._id === productId),
      `got ${wishAdd.status}`
    );
    const wishList = await req('/api/wishlist', { token: userToken });
    check(
      'GET /api/wishlist returns the saved product',
      wishList.status === 200 && wishList.data.some((p) => p._id === productId)
    );
    const wishNoAuth = await req('/api/wishlist');
    check('GET /api/wishlist without token returns 401', wishNoAuth.status === 401, `got ${wishNoAuth.status}`);
    const wishRemove = await req(`/api/wishlist/${productId}`, { method: 'DELETE', token: userToken });
    check(
      'DELETE /api/wishlist/:productId removes the product',
      wishRemove.status === 200 && !wishRemove.data.some((p) => p._id === productId)
    );

    // ---------- 12. Negative cases, validation & hardening ----------
    const adminToken = adminLogin.data.token;
    const missingId = 'aaaaaaaaaaaaaaaaaaaaaaaa'; // valid ObjectId shape, does not exist

    // Health endpoint
    const health = await req('/api/health');
    check('GET /api/health returns 200 with status ok', health.status === 200 && health.data.status === 'ok');

    // Unknown /api route -> JSON 404
    const unknown = await req('/api/definitely-not-a-route');
    check(
      'GET unknown /api route returns JSON 404',
      unknown.status === 404 && typeof (unknown.data && unknown.data.message) === 'string',
      `got ${unknown.status}`
    );

    // Auth negatives
    const wrongPw = await req('/api/auth/login', {
      method: 'POST',
      body: { email: 'test@smoke.test', password: 'wrong-password' },
    });
    check('POST /api/auth/login with wrong password returns 401', wrongPw.status === 401, `got ${wrongPw.status}`);

    const dupReg = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Copy Cat', email: 'test@smoke.test', password: 'test1234' },
    });
    check('POST /api/auth/register with duplicate email returns 400', dupReg.status === 400, `got ${dupReg.status}`);

    const badReg = await req('/api/auth/register', {
      method: 'POST',
      body: { email: 'incomplete@smoke.test' },
    });
    check('POST /api/auth/register with missing fields returns 400', badReg.status === 400, `got ${badReg.status}`);

    const profile = await req('/api/auth/profile', { token: userToken });
    check(
      'GET /api/auth/profile with token returns the user',
      profile.status === 200 && profile.data.email === 'test@smoke.test'
    );
    const profileNoAuth = await req('/api/auth/profile');
    check('GET /api/auth/profile without token returns 401', profileNoAuth.status === 401, `got ${profileNoAuth.status}`);

    // Rate limiter is mounted on auth routes (RateLimit header present)
    const rlRes = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@smoke.test', password: 'test1234' }),
    });
    check(
      'Auth routes are rate limited (RateLimit header present)',
      Boolean(rlRes.headers.get('ratelimit') || rlRes.headers.get('ratelimit-limit')),
      `headers: ${[...rlRes.headers.keys()].join(',')}`
    );

    // Products: categories, sorting, pagination, id handling
    const cats = await req('/api/products/categories');
    check(
      'GET /api/products/categories returns the seeded categories',
      cats.status === 200 && Array.isArray(cats.data) && cats.data.includes('Electronics') && cats.data.includes('Books')
    );
    const sorted = await req('/api/products?sort=price-asc&limit=50');
    const prices = sorted.data.products.map((p) => p.price);
    check(
      'GET /api/products?sort=price-asc sorts ascending',
      sorted.status === 200 && prices.every((v, i) => i === 0 || v >= prices[i - 1])
    );
    const page1 = await req('/api/products?limit=2&page=1');
    check(
      'GET /api/products paginates (limit=2)',
      page1.status === 200 && page1.data.products.length === 2 && page1.data.pages >= 2,
      `pages=${page1.data && page1.data.pages}`
    );
    const missingProduct = await req(`/api/products/${missingId}`);
    check('GET /api/products/:id with unknown id returns 404', missingProduct.status === 404, `got ${missingProduct.status}`);
    const invalidProduct = await req('/api/products/not-a-valid-id');
    check('GET /api/products/:id with malformed id returns 400', invalidProduct.status === 400, `got ${invalidProduct.status}`);

    // Reviews: validation + duplicates
    const dupReview = await req(`/api/products/${productId}/reviews`, {
      method: 'POST',
      token: userToken,
      body: { rating: 4, comment: 'Second review from the same user.' },
    });
    check('POST duplicate review returns 400', dupReview.status === 400, `got ${dupReview.status}`);
    const badReview = await req(`/api/products/${productId}/reviews`, {
      method: 'POST',
      token: userToken,
      body: { rating: 4 },
    });
    check('POST review without comment returns 400', badReview.status === 400, `got ${badReview.status}`);
    const reviewMissing = await req(`/api/products/${missingId}/reviews`, {
      method: 'POST',
      token: userToken,
      body: { rating: 4, comment: 'Reviewing a ghost product.' },
    });
    check('POST review for unknown product returns 404', reviewMissing.status === 404, `got ${reviewMissing.status}`);
    const reviewNoAuth = await req(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: { rating: 4, comment: 'Anonymous review.' },
    });
    check('POST review without token returns 401', reviewNoAuth.status === 401, `got ${reviewNoAuth.status}`);

    // Orders: validation + ownership
    const emptyOrder = await req('/api/orders', {
      method: 'POST',
      token: userToken,
      body: { orderItems: [], shippingAddress: { address: '1 St', city: 'Faridabad' } },
    });
    check('POST /api/orders with no items returns 400', emptyOrder.status === 400, `got ${emptyOrder.status}`);
    const noAddress = await req('/api/orders', {
      method: 'POST',
      token: userToken,
      body: { orderItems: [{ product: productId, qty: 1 }] },
    });
    check('POST /api/orders without shipping address returns 400', noAddress.status === 400, `got ${noAddress.status}`);
    const ghostOrder = await req('/api/orders', {
      method: 'POST',
      token: userToken,
      body: {
        orderItems: [{ product: missingId, qty: 1 }],
        shippingAddress: { address: '1 St', city: 'Faridabad', postalCode: '121001', country: 'India' },
      },
    });
    check('POST /api/orders with unknown product returns 404', ghostOrder.status === 404, `got ${ghostOrder.status}`);
    const stockOrder = await req('/api/orders', {
      method: 'POST',
      token: userToken,
      body: {
        orderItems: [{ product: productId, qty: 99999 }],
        shippingAddress: { address: '1 St', city: 'Faridabad', postalCode: '121001', country: 'India' },
      },
    });
    check('POST /api/orders exceeding stock returns 400', stockOrder.status === 400, `got ${stockOrder.status}`);

    // Second user must not see or pay for the first user's order
    const reg2 = await req('/api/auth/register', {
      method: 'POST',
      body: { name: 'Second User', email: 'second@smoke.test', password: 'second123' },
    });
    const user2Token = reg2.data.token;
    const foreignOrder = await req(`/api/orders/${order.data._id}`, { token: user2Token });
    check("GET another user's order returns 403", foreignOrder.status === 403, `got ${foreignOrder.status}`);
    const foreignPay = await req(`/api/orders/${order.data._id}/pay`, { method: 'PUT', token: user2Token });
    check("PUT pay on another user's order returns 403", foreignPay.status === 403, `got ${foreignPay.status}`);
    const missingOrder = await req(`/api/orders/${missingId}`, { token: userToken });
    check('GET /api/orders/:id with unknown id returns 404', missingOrder.status === 404, `got ${missingOrder.status}`);

    // Order status flow: admin only, valid values only
    const statusForbidden = await req(`/api/orders/${order.data._id}/status`, {
      method: 'PUT',
      token: userToken,
      body: { status: 'Shipped' },
    });
    check('PUT /api/orders/:id/status as non-admin returns 403', statusForbidden.status === 403, `got ${statusForbidden.status}`);
    const statusInvalid = await req(`/api/orders/${order.data._id}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Flying' },
    });
    check('PUT /api/orders/:id/status with invalid status returns 400', statusInvalid.status === 400, `got ${statusInvalid.status}`);
    const statusOk = await req(`/api/orders/${order.data._id}/status`, {
      method: 'PUT',
      token: adminToken,
      body: { status: 'Shipped' },
    });
    check(
      'PUT /api/orders/:id/status as admin updates the status',
      statusOk.status === 200 && statusOk.data.status === 'Shipped',
      `got ${statusOk.status}`
    );
    const allOrders = await req('/api/orders', { token: adminToken });
    check('GET /api/orders as admin returns all orders', allOrders.status === 200 && allOrders.data.length >= 1);
    const allOrdersForbidden = await req('/api/orders', { token: userToken });
    check('GET /api/orders as non-admin returns 403', allOrdersForbidden.status === 403, `got ${allOrdersForbidden.status}`);

    // Admin product management: validation + 404s
    const badProduct = await req('/api/products', {
      method: 'POST',
      token: adminToken,
      body: { name: 'No Category Gadget', price: 100 },
    });
    check('POST /api/products missing category returns 400', badProduct.status === 400, `got ${badProduct.status}`);
    const createForbidden = await req('/api/products', {
      method: 'POST',
      token: userToken,
      body: { name: 'Sneaky Gadget', price: 100, category: 'Electronics' },
    });
    check('POST /api/products as non-admin returns 403', createForbidden.status === 403, `got ${createForbidden.status}`);
    const updateMissing = await req(`/api/products/${missingId}`, {
      method: 'PUT',
      token: adminToken,
      body: { price: 1 },
    });
    check('PUT /api/products/:id with unknown id returns 404', updateMissing.status === 404, `got ${updateMissing.status}`);
    const deleteMissing = await req(`/api/products/${missingId}`, { method: 'DELETE', token: adminToken });
    check('DELETE /api/products/:id with unknown id returns 404', deleteMissing.status === 404, `got ${deleteMissing.status}`);
    const tempProduct = await req('/api/products', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Disposable Gadget', price: 10, category: 'Electronics', countInStock: 1 },
    });
    const updateOk = await req(`/api/products/${tempProduct.data._id}`, {
      method: 'PUT',
      token: adminToken,
      body: { price: 42 },
    });
    check(
      'PUT /api/products/:id as admin updates fields',
      updateOk.status === 200 && updateOk.data.price === 42,
      `got ${updateOk.status}`
    );
    const deleteOk = await req(`/api/products/${tempProduct.data._id}`, { method: 'DELETE', token: adminToken });
    check('DELETE /api/products/:id as admin removes it', deleteOk.status === 200, `got ${deleteOk.status}`);

    // Admin user management: cannot delete an admin; can delete a normal user
    const deleteAdmin = await req(`/api/users/${admin._id}`, { method: 'DELETE', token: adminToken });
    check('DELETE /api/users/:id for an admin returns 400', deleteAdmin.status === 400, `got ${deleteAdmin.status}`);
    const deleteUser2 = await req(`/api/users/${reg2.data._id}`, { method: 'DELETE', token: adminToken });
    check('DELETE /api/users/:id as admin removes a normal user', deleteUser2.status === 200, `got ${deleteUser2.status}`);

    // Wishlist negatives
    const wishGhost = await req(`/api/wishlist/${missingId}`, { method: 'POST', token: userToken });
    check('POST /api/wishlist/:productId with unknown product returns 404', wishGhost.status === 404, `got ${wishGhost.status}`);
    const wishInvalid = await req('/api/wishlist/not-a-valid-id', { method: 'POST', token: userToken });
    check('POST /api/wishlist/:productId with malformed id returns 400', wishInvalid.status === 400, `got ${wishInvalid.status}`);
    const wishAddAgain = await req(`/api/wishlist/${productId}`, { method: 'POST', token: userToken });
    const wishAddTwice = await req(`/api/wishlist/${productId}`, { method: 'POST', token: userToken });
    check(
      'POST /api/wishlist/:productId twice stays idempotent (no duplicates)',
      wishAddAgain.status === 201 &&
        wishAddTwice.status === 200 &&
        wishAddTwice.data.filter((p) => p._id === productId).length === 1,
      `got ${wishAddAgain.status}/${wishAddTwice.status}`
    );
    await req(`/api/wishlist/${productId}`, { method: 'DELETE', token: userToken });
  } catch (err) {
    failed += 1;
    console.error('FAIL  smoke test crashed:', err);
  } finally {
    if (server) await new Promise((r) => server.close(r));
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  }

  console.log(`\nSmoke test summary: ${passed} passed, ${failed} failed, ${passed + failed} total`);
  process.exit(failed > 0 ? 1 : 0);
})();

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { createProductController } from '../src/controllers/product.controller.js';
import { createUserController } from '../src/controllers/user.controller.js';
import { ProductService } from '../src/services/product.service.js';
import { UserService } from '../src/services/user.service.js';
import { PRODUCT_STATUS, USER_ROLES } from '../src/constants/index.js';

const id = '507f1f77bcf86cd799439011';

function memoryRepository() {
  const records = new Map();
  return {
    getAll: async ({ status } = {}) => [...records.values()].filter((item) => !status || item.status === status),
    getById: async (key) => records.get(key) ?? null,
    create: async (data) => {
      const record = { _id: id, ...data };
      records.set(id, record);
      return record;
    },
    update: async (key, data) => {
      if (!records.has(key)) return null;
      const record = { ...records.get(key), ...data };
      records.set(key, record);
      return record;
    },
    delete: async (key) => {
      const record = records.get(key) ?? null;
      records.delete(key);
      return record;
    },
  };
}

test('HTTP: Products y Users recorren Router → Controller → Service → Repository', async (t) => {
  const app = createApp({
    productController: createProductController(new ProductService(memoryRepository())),
    userController: createUserController(new UserService(memoryRepository())),
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const request = (path, method = 'GET', body) => fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

  let response = await request('/products', 'POST', { name: 'Caja', price: 25, stock: 3 });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).data.status, PRODUCT_STATUS.AVAILABLE);
  response = await request(`/products/${id}`, 'PATCH', { stock: 0 });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.status, PRODUCT_STATUS.OUT_OF_STOCK);
  response = await request(`/products?status=${PRODUCT_STATUS.AVAILABLE}`);
  assert.deepEqual((await response.json()).data, []);
  response = await request(`/products/${id}`);
  assert.equal(response.status, 200);
  response = await request('/products', 'POST', { name: 'Caja', price: -1, stock: 1 });
  assert.equal(response.status, 400);
  response = await request(`/products/${id}`, 'PATCH', { status: PRODUCT_STATUS.AVAILABLE });
  assert.equal(response.status, 400);
  response = await request('/products/invalid');
  assert.equal(response.status, 400);
  response = await request(`/products/${id}`, 'DELETE');
  assert.equal(response.status, 204);
  response = await request(`/products/${id}`);
  assert.equal(response.status, 404);

  response = await request('/users', 'POST', { name: ' Ana ', email: ' ANA@example.com ' });
  assert.equal(response.status, 201);
  const user = (await response.json()).data;
  assert.equal(user.role, USER_ROLES.USER);
  assert.equal(user.email, 'ana@example.com');
  response = await request('/users');
  assert.equal((await response.json()).data.length, 1);
  response = await request(`/users/${id}`, 'PATCH', { role: USER_ROLES.ADMIN });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).data.role, USER_ROLES.ADMIN);
  response = await request('/users', 'POST', { name: 'Ana', email: 'incorrecto' });
  assert.equal(response.status, 400);
  response = await request(`/users/${id}`, 'DELETE');
  assert.equal(response.status, 204);
  response = await request(`/users/${id}`);
  assert.equal(response.status, 404);
  response = await fetch(`${base}/products`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{',
  });
  assert.equal(response.status, 400);
});

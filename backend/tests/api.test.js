const path = require('path');
const net = require('net');
const { spawn } = require('child_process');
const request = require('supertest');

const backendDirectory = path.join(__dirname, '..');
const testDatabaseUri = process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/medifind_test';
const testRunId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
let apiProcess;
let apiUrl;
let apiOutput = '';
let pharmacyOne;
let pharmacyTwo;
let customer;

jest.setTimeout(30000);

async function findAvailablePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
}

async function waitForApi() {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (apiProcess.exitCode !== null) {
      throw new Error(`Test API exited before becoming ready. ${apiOutput}`);
    }
    try {
      const response = await request(apiUrl).get('/api/health').timeout({ deadline: 1000 });
      if (response.status === 200) return;
    } catch (error) {
      if (!['ECONNREFUSED', 'ECONNRESET', 'ECONNABORTED'].includes(error.code)) {
        throw error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Test API did not become ready. ${apiOutput}`);
}

async function registerAccount(role, label) {
  const response = await request(apiUrl).post('/api/auth/register').send({
    name: `${label} User`,
    email: `${label}-${testRunId}@example.test`,
    password: 'StrongPass!234',
    role,
    ...(role === 'pharmacy'
      ? {
          pharmacyName: `${label} Pharmacy`,
          phone: '555-0100',
          address: `${label} Main Street`
        }
      : {})
  });
  expect(response.status).toBe(201);
  return response.body;
}

beforeAll(async () => {
  const port = await findAvailablePort();
  apiUrl = `http://127.0.0.1:${port}`;
  apiProcess = spawn(process.execPath, [path.join(backendDirectory, 'Server.js')], {
    cwd: backendDirectory,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      JWT_SECRET: 'test-only-secret-with-more-than-32-characters',
      PORT: String(port),
      MONGODB_URI: testDatabaseUri,
      CLIENT_URL: 'http://localhost:5173'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  apiProcess.stdout.on('data', (chunk) => { apiOutput += chunk.toString(); });
  apiProcess.stderr.on('data', (chunk) => { apiOutput += chunk.toString(); });
  await waitForApi();
  pharmacyOne = await registerAccount('pharmacy', 'first');
  pharmacyTwo = await registerAccount('pharmacy', 'second');
  customer = await registerAccount('customer', 'customer');
});

afterAll(async () => {
  if (apiProcess && apiProcess.exitCode === null) {
    await new Promise((resolve) => {
      apiProcess.once('exit', resolve);
      apiProcess.kill();
    });
  }
});

describe('MediFind role-based API', () => {
  test('registers role-specific accounts without exposing passwords', () => {
    expect(pharmacyOne.user.role).toBe('pharmacy');
    expect(pharmacyOne.user.pharmacyName).toBe('first Pharmacy');
    expect(customer.user.role).toBe('customer');
    expect(customer.user.password).toBeUndefined();
  });

  test('requires sign-in and blocks customers from pharmacy management', async () => {
    const anonymous = await request(apiUrl).get('/api/pharmacy/listings');
    expect(anonymous.status).toBe(401);

    const anonymousCustomerSearch = await request(apiUrl).get('/api/medicines');
    expect(anonymousCustomerSearch.status).toBe(401);

    const customerRequest = await request(apiUrl)
      .post('/api/pharmacy/listings')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({});
    expect(customerRequest.status).toBe(403);

    const pharmacyCustomerSearch = await request(apiUrl)
      .get('/api/medicines')
      .set('Authorization', `Bearer ${pharmacyOne.token}`);
    expect(pharmacyCustomerSearch.status).toBe(403);

    const pharmacyLogin = await request(apiUrl).post('/api/auth/login').send({
      email: `first-${testRunId}@example.test`,
      password: 'StrongPass!234',
      role: 'pharmacy'
    });
    expect(pharmacyLogin.status).toBe(200);
    expect(pharmacyLogin.body.user.role).toBe('pharmacy');

    const customerLogin = await request(apiUrl).post('/api/auth/login').send({
      email: `customer-${testRunId}@example.test`,
      password: 'StrongPass!234',
      role: 'customer'
    });
    expect(customerLogin.status).toBe(200);
    expect(customerLogin.body.user.role).toBe('customer');

    const wrongRoleLogin = await request(apiUrl).post('/api/auth/login').send({
      email: `first-${testRunId}@example.test`,
      password: 'StrongPass!234',
      role: 'customer'
    });
    expect(wrongRoleLogin.status).toBe(403);
  });

  test('lets owners create, update and delete only their own listings', async () => {
    const listingDetails = {
      medicineName: `Owner Scoped ${testRunId}`,
      brand: 'MediFind',
      category: 'Test',
      price: 12.5,
      stockQuantity: 8
    };
    const created = await request(apiUrl)
      .post('/api/pharmacy/listings')
      .set('Authorization', `Bearer ${pharmacyOne.token}`)
      .send(listingDetails);
    expect(created.status).toBe(201);

    const anotherOwnerUpdate = await request(apiUrl)
      .put(`/api/pharmacy/listings/${created.body.medicine._id}`)
      .set('Authorization', `Bearer ${pharmacyTwo.token}`)
      .send({ ...listingDetails, price: 1 });
    expect(anotherOwnerUpdate.status).toBe(404);

    const anotherOwnerDelete = await request(apiUrl)
      .delete(`/api/pharmacy/listings/${created.body.medicine._id}`)
      .set('Authorization', `Bearer ${pharmacyTwo.token}`);
    expect(anotherOwnerDelete.status).toBe(404);

    const updated = await request(apiUrl)
      .put(`/api/pharmacy/listings/${created.body.medicine._id}`)
      .set('Authorization', `Bearer ${pharmacyOne.token}`)
      .send({ ...listingDetails, price: 9.75, stockQuantity: 0 });
    expect(updated.status).toBe(200);
    expect(updated.body.medicine.price).toBe(9.75);
    expect(updated.body.medicine.stockQuantity).toBe(0);

    const deleted = await request(apiUrl)
      .delete(`/api/pharmacy/listings/${created.body.medicine._id}`)
      .set('Authorization', `Bearer ${pharmacyOne.token}`);
    expect(deleted.status).toBe(200);
  });

  test('allows customers to search and compare prices with pharmacy contacts', async () => {
    const medicineName = `Compare ${testRunId}`;
    const listings = [
      { medicineName, brand: 'Brand A', category: 'Test', price: 18, stockQuantity: 4 },
      { medicineName, brand: 'Brand B', category: 'Test', price: 11, stockQuantity: 0 }
    ];
    await Promise.all([
      request(apiUrl).post('/api/pharmacy/listings')
        .set('Authorization', `Bearer ${pharmacyOne.token}`).send(listings[0]),
      request(apiUrl).post('/api/pharmacy/listings')
        .set('Authorization', `Bearer ${pharmacyTwo.token}`).send(listings[1])
    ]);

    const response = await request(apiUrl)
      .get('/api/medicines')
      .set('Authorization', `Bearer ${customer.token}`)
      .query({ q: medicineName });
    expect(response.status).toBe(200);
    expect(response.body.medicines).toHaveLength(2);
    expect(response.body.medicines[0].price).toBe(11);
    expect(response.body.medicines[0].stockQuantity).toBe(0);
    expect(response.body.medicines[0].pharmacy.phone).toBe('555-0100');
    expect(response.body.medicines[0].pharmacy.address).toBe('second Main Street');
  });

  test('rejects invalid listing price and duplicate account email', async () => {
    const invalidListing = await request(apiUrl)
      .post('/api/pharmacy/listings')
      .set('Authorization', `Bearer ${pharmacyOne.token}`)
      .send({
        medicineName: 'Invalid price test',
        brand: 'Test',
        category: 'Test',
        price: -1,
        stockQuantity: 1
      });
    expect(invalidListing.status).toBe(400);

    const duplicateEmail = await request(apiUrl).post('/api/auth/register').send({
      name: 'Duplicate User',
      email: `customer-${testRunId}@example.test`,
      password: 'StrongPass!234',
      role: 'customer'
    });
    expect(duplicateEmail.status).toBe(409);
  });
});

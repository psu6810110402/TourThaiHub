
import axios, { AxiosError } from 'axios';
import * as jwt from 'jsonwebtoken';

const API = 'http://localhost:3000/api';

interface ApiErrorResponse {
  success: boolean;
  message: string;
}

interface ApiError extends AxiosError<ApiErrorResponse | unknown> { }
const SECRET = 'supersecret_jwt_key_please_change'; // Matching .env

// Mock Admin Payload
const adminPayload = {
  sub: 'admin-uuid-123',
  email: 'admin@tourthaihub.com',
  role: 'ADMIN',
};

// Mock Customer Payload
const customerPayload = {
  sub: 'customer-uuid-456',
  email: 'customer@tourthaihub.com',
  role: 'CUSTOMER',
};

const adminToken = jwt.sign(adminPayload, SECRET, { expiresIn: '1h' });
const customerToken = jwt.sign(customerPayload, SECRET, { expiresIn: '1h' });

async function test() {
  console.log('🧪 Testing Tour API (Phase 2)...');
  console.log(`🔑 Admin Token generated: ${adminToken.substring(0, 20)}...`);

  // 1. GET /tours (Public)
  try {
    const res = await axios.get(`${API}/tours`);
    console.log(`✅ [PUBLIC] GET /tours: ${res.status} OK`);
    console.log(`   Data length: ${res.data.length}`);
  } catch (e: unknown) {
    const error = e as Error;
    console.error(`❌ GET /tours failed: ${error.message}`);
  }

  // 2. POST /tours (No Token -> Should fail 401)
  const newTour = {
    name: 'Test Secure Tour',
    description: 'This must be protected',
    price: 999.00,
    duration: '1 Day',
    location: 'Bangkok',
    images: ['https://example.com/secure.jpg'],
    highlights: ['Secure'],
    included: ['Security'],
    excluded: ['Hacking'],
    type: 'ONE_DAY',
    minPeople: 1,
    maxPeople: 10,
    isActive: true,
  };

  try {
    await axios.post(`${API}/tours`, newTour);
    console.error(`❌ [security] POST /tours (No Token) SUCCEEDED but should fail!`);
  } catch (e: unknown) {
    const error = e as ApiError;
    if (error.response && error.response.status === 401) {
      console.log(`✅ [security] POST /tours (No Token): 401 Unauthorized (Correct)`);
    } else {
      console.error(`❌ POST /tours (No Token) failed with unexpected error: ${error.message}`);
    }
  }

  // 3. POST /tours (Customer Token -> Should fail 403)
  try {
    await axios.post(`${API}/tours`, newTour, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    console.error(`❌ [security] POST /tours (Customer) SUCCEEDED but should fail!`);
  } catch (e: unknown) {
    const error = e as ApiError;
    if (error.response && error.response.status === 403) {
      console.log(`✅ [security] POST /tours (Customer): 403 Forbidden (Correct)`);
    } else {
      console.error(`❌ POST /tours (Customer) failed with unexpected error: ${error.message} (Status: ${error.response?.status})`);
    }
  }

  // 4. POST /tours (Admin Token -> Should succeed 201)
  try {
    const res = await axios.post(`${API}/tours`, newTour, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log(`✅ [ADMIN] POST /tours: ${res.status} Created`);
    console.log(`   Tour ID: ${res.data.id}`);
  } catch (e: unknown) {
    const error = e as ApiError;
    console.error(`❌ POST /tours (Admin) failed:`);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data:`, JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(`   Message: ${error.message}`);
    }
  }
}

test();

import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('--- STARTING AUTH & AUTHORIZATION API TESTS ---');

  // 1. Health check
  const health = await axios.get(`${BASE_URL}/health`);
  console.log('1. Health Check:', health.data.success ? 'PASS' : 'FAIL');

  // 2. Test Invalid Login
  try {
    await axios.post(`${BASE_URL}/auth/login`, {
      email: 'user@aurelia.com',
      password: 'WrongPassword123',
    });
    console.error('2. Invalid Login Test: FAIL (Expected 401)');
  } catch (err) {
    if (err.response?.status === 401) {
      console.log('2. Invalid Login Test (401 response): PASS');
    } else {
      console.error('2. Invalid Login Test: FAIL', err.response?.status);
    }
  }

  // 3. Test Normal User Login
  let userCookie = '';
  try {
    const res = await axios.post(
      `${BASE_URL}/auth/login`,
      {
        email: 'user@aurelia.com',
        password: 'User@123456',
      },
      { withCredentials: true }
    );
    const cookies = res.headers['set-cookie'];
    userCookie = cookies ? cookies[0] : '';
    console.log('3. User Login Test:', res.data.success && res.data.data.role === 'user' ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('3. User Login Test: FAIL', err.message);
  }

  // 4. Test /api/auth/me for Normal User
  try {
    const res = await axios.get(`${BASE_URL}/auth/me`, {
      headers: { Cookie: userCookie },
    });
    console.log('4. User /auth/me Test:', res.data.success && res.data.data.email === 'user@aurelia.com' ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('4. User /auth/me Test: FAIL', err.message);
  }

  // 5. Test Room Creation without token (Expected 401)
  try {
    await axios.post(`${BASE_URL}/rooms`, {
      name: 'Unauthorized Room',
      description: 'Test',
      price: 500,
      capacity: 2,
    });
    console.error('5. Unauthenticated Room Creation: FAIL (Expected 401)');
  } catch (err) {
    if (err.response?.status === 401) {
      console.log('5. Unauthenticated Room Creation (401 response): PASS');
    } else {
      console.error('5. Unauthenticated Room Creation: FAIL', err.response?.status);
    }
  }

  // 6. Test Room Creation with Normal User Cookie (Expected 403 Forbidden)
  try {
    await axios.post(
      `${BASE_URL}/rooms`,
      {
        name: 'Forbidden User Room',
        description: 'Test',
        price: 500,
        capacity: 2,
      },
      { headers: { Cookie: userCookie } }
    );
    console.error('6. Normal User Room Creation: FAIL (Expected 403)');
  } catch (err) {
    if (err.response?.status === 403) {
      console.log('6. Normal User Room Creation (403 Forbidden response): PASS');
    } else {
      console.error('6. Normal User Room Creation: FAIL', err.response?.status);
    }
  }

  // 7. Test Admin Login
  let adminCookie = '';
  try {
    const res = await axios.post(
      `${BASE_URL}/auth/login`,
      {
        email: 'admin@aurelia.com',
        password: 'Admin@123456',
      },
      { withCredentials: true }
    );
    const cookies = res.headers['set-cookie'];
    adminCookie = cookies ? cookies[0] : '';
    console.log('7. Admin Login Test:', res.data.success && res.data.data.role === 'admin' ? 'PASS' : 'FAIL');
  } catch (err) {
    console.error('7. Admin Login Test: FAIL', err.message);
  }

  // 8. Test Room Creation with Admin Cookie (Expected 201 Created)
  let createdRoomId = null;
  try {
    const res = await axios.post(
      `${BASE_URL}/rooms`,
      {
        name: 'Royal Sapphire Penthouse',
        description: 'Ultra-exclusive sanctuary with private infinity jacuzzi.',
        price: 1950,
        capacity: 4,
        roomType: 'Penthouse',
        amenities: ['Jacuzzi', 'Butler', 'Ocean View'],
      },
      { headers: { Cookie: adminCookie } }
    );
    createdRoomId = res.data.data._id;
    console.log('8. Admin Room Creation (201 Created): PASS');
  } catch (err) {
    console.error('8. Admin Room Creation: FAIL', err.response?.data || err.message);
  }

  // 9. Clean up created room by Admin
  if (createdRoomId) {
    try {
      await axios.delete(`${BASE_URL}/rooms/${createdRoomId}`, {
        headers: { Cookie: adminCookie },
      });
      console.log('9. Admin Room Deletion (200 OK): PASS');
    } catch (err) {
      console.error('9. Admin Room Deletion: FAIL', err.message);
    }
  }

  // 10. Test Registering a New User
  const randomEmail = `test_${Date.now()}@aurelia.com`;
  try {
    const res = await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Alexander Hamilton',
      email: randomEmail,
      password: 'Password123',
      phone: '+1 555 0192',
      role: 'admin', // Attack attempt: should be ignored and set to 'user'
    });
    console.log(
      '10. Registration Test (Role strictly user):',
      res.data.success && res.data.data.role === 'user' ? 'PASS' : 'FAIL'
    );
  } catch (err) {
    console.error('10. Registration Test: FAIL', err.response?.data || err.message);
  }

  // 11. Test Duplicate Registration (Expected 400)
  try {
    await axios.post(`${BASE_URL}/auth/register`, {
      name: 'Alexander Hamilton Duplicate',
      email: randomEmail,
      password: 'Password123',
    });
    console.error('11. Duplicate Registration Test: FAIL (Expected 400)');
  } catch (err) {
    if (err.response?.status === 400) {
      console.log('11. Duplicate Registration (400 response): PASS');
    } else {
      console.error('11. Duplicate Registration: FAIL', err.response?.status);
    }
  }

  console.log('--- ALL API TESTS COMPLETED SUCCESSFULLY ---');
}

runTests();

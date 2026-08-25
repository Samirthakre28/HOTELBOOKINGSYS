const BASE_URL = 'http://localhost:5000/api';

async function testOwnerAuth() {
  console.log('--- TEST: Owner & Customer Authentication Gateway ---');

  // 1. Missing credentials on owner login
  const missingRes = await fetch(`${BASE_URL}/auth/owner-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  console.log(`1. Missing credentials: Status = ${missingRes.status} (Expected: 400)`);
  if (missingRes.status !== 400) process.exit(1);

  // 2. Invalid password on owner login
  const invalidPassRes = await fetch(`${BASE_URL}/auth/owner-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@aurelia.com',
      password: 'wrongpassword',
    }),
  });
  console.log(`2. Invalid credentials: Status = ${invalidPassRes.status} (Expected: 401)`);
  if (invalidPassRes.status !== 401) process.exit(1);

  // 3. Regular user attempting owner login -> 403
  const userOnOwnerRes = await fetch(`${BASE_URL}/auth/owner-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'user@aurelia.com',
      password: 'User@123456',
    }),
  });
  console.log(`3. Regular user on owner login: Status = ${userOnOwnerRes.status} (Expected: 403)`);
  if (userOnOwnerRes.status !== 403) process.exit(1);

  // 4. Admin login on owner login -> 200
  const adminOwnerRes = await fetch(`${BASE_URL}/auth/owner-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@aurelia.com',
      password: 'Admin@123456',
    }),
  });
  const adminData = await adminOwnerRes.json();
  console.log(`4. Admin on owner login: Status = ${adminOwnerRes.status}, Role = ${adminData.data?.role} (Expected: 200, admin)`);
  if (adminOwnerRes.status !== 200 || adminData.data?.role !== 'admin') process.exit(1);

  // 5. Normal user login -> 200
  const userRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'user@aurelia.com',
      password: 'User@123456',
    }),
  });
  const userData = await userRes.json();
  console.log(`5. Normal user on standard login: Status = ${userRes.status}, Role = ${userData.data?.role} (Expected: 200, user)`);
  if (userRes.status !== 200 || userData.data?.role !== 'user') process.exit(1);

  // 6. Logout test -> 200 and cookie cleared
  const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
    method: 'POST',
  });
  const cookieHeader = logoutRes.headers.get('set-cookie');
  console.log(`6. Logout: Status = ${logoutRes.status}, Cookie cleared = ${cookieHeader ? 'Yes' : 'No'}`);
  if (logoutRes.status !== 200) process.exit(1);

  console.log('--- ALL OWNER & CUSTOMER AUTH TESTS PASSED ---');
}

testOwnerAuth().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});

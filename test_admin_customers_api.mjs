const BASE_URL = 'http://localhost:5000/api';

async function testAdminCustomers() {
  console.log('--- TEST: Admin Customers API ---');

  // 1. Test unauthenticated request -> 401
  const unauthRes = await fetch(`${BASE_URL}/admin/customers`);
  console.log(`1. Unauthenticated request: Status = ${unauthRes.status} (Expected: 401)`);
  if (unauthRes.status !== 401) {
    console.error('FAILED: Unauthenticated request should be 401');
    process.exit(1);
  }

  // 2. Login as regular user
  const userLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'user@aurelia.com',
      password: 'User@123456',
    }),
  });
  const userCookie = userLoginRes.headers.get('set-cookie');
  console.log(`2. User login: Status = ${userLoginRes.status}`);

  // 3. User attempts to access admin customers -> 403
  const userForbiddenRes = await fetch(`${BASE_URL}/admin/customers`, {
    headers: { Cookie: userCookie },
  });
  console.log(`3. Regular user access: Status = ${userForbiddenRes.status} (Expected: 403)`);
  if (userForbiddenRes.status !== 403) {
    console.error('FAILED: Regular user should be forbidden (403)');
    process.exit(1);
  }

  // 4. Login as Admin / Owner
  const adminLoginRes = await fetch(`${BASE_URL}/auth/owner-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@aurelia.com',
      password: 'Admin@123456',
    }),
  });
  const adminCookie = adminLoginRes.headers.get('set-cookie');
  console.log(`4. Admin login: Status = ${adminLoginRes.status}`);

  // 5. Admin accesses /api/admin/customers -> 200
  const adminCustomersRes = await fetch(`${BASE_URL}/admin/customers`, {
    headers: { Cookie: adminCookie },
  });
  const data = await adminCustomersRes.json();
  console.log(`5. Admin access: Status = ${adminCustomersRes.status}, Count = ${data.count}`);

  if (adminCustomersRes.status !== 200 || !data.success || !Array.isArray(data.data)) {
    console.error('FAILED: Admin should receive 200 with customer array');
    process.exit(1);
  }

  // 6. Security verification: Verify passwords are NEVER present
  for (const customer of data.data) {
    if (customer.password) {
      console.error(`SECURITY VIOLATION: Password field exposed for user ${customer.email}!`);
      process.exit(1);
    }
    console.log(`   Customer: ${customer.name} (${customer.email}), Phone: ${customer.phone}, Bookings: ${customer.bookingCount}, Appointments: ${customer.appointmentCount}`);
  }

  console.log('--- ALL ADMIN CUSTOMERS TESTS PASSED ---');
}

testAdminCustomers().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});

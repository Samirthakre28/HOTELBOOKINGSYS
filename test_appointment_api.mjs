import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function runAppointmentTests() {
  console.log('=== STARTING HOTEL APPOINTMENTS / SERVICE BOOKING API TESTS ===');

  // 1. User & Admin Logins
  let userCookie = '';
  let adminCookie = '';

  const userLogin = await axios.post(`${BASE_URL}/auth/login`, {
    email: 'user@aurelia.com',
    password: 'User@123456',
  });
  userCookie = userLogin.headers['set-cookie'][0];
  console.log('1. User Login:', userLogin.data.success ? 'PASS' : 'FAIL');

  const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
    email: 'admin@aurelia.com',
    password: 'Admin@123456',
  });
  adminCookie = adminLogin.headers['set-cookie'][0];
  console.log('2. Admin Login:', adminLogin.data.success ? 'PASS' : 'FAIL');

  // 2. Fetch Services to get a test Service ID
  const servicesRes = await axios.get(`${BASE_URL}/services`);
  const testService = servicesRes.data.data[0];
  const serviceId = testService._id;
  console.log(`3. Target Test Service: "${testService.name}" (ID: ${serviceId}, Price: ₹${testService.price}/person)`);

  const uniqueOffset = Math.floor(Math.random() * 500) + 50;
  const testD = new Date();
  testD.setDate(testD.getDate() + uniqueOffset);
  const testDate = testD.toISOString().split('T')[0];

  // 3. Check Initial Availability for Slot 14:00
  const availBefore = await axios.get(`${BASE_URL}/appointments/check-availability`, {
    params: { serviceId, date: testDate, time: '14:00' },
  });
  console.log('4. Initial Slot Availability Check (Expected Available):', availBefore.data.available ? 'PASS' : 'FAIL');

  // 4. Create Initial Appointment (14:00, 2 guests)
  const app1 = await axios.post(
    `${BASE_URL}/appointments`,
    {
      serviceId,
      date: testDate,
      time: '14:00',
      guests: 2,
      notes: 'Lavender oil preferred for relaxation.',
    },
    { headers: { Cookie: userCookie } }
  );

  const expectedTotal1 = 2 * testService.price;
  console.log(
    `5. Create Appointment (201 Created & Server Calculated Price ₹${app1.data.data.totalAmount}):`,
    app1.status === 201 && app1.data.data.totalAmount === expectedTotal1 ? 'PASS' : 'FAIL'
  );
  const app1Id = app1.data.data._id;

  // 5. Test Conflicting Slot (Same service, date, time: 14:00 -> Expected 409 Conflict)
  try {
    await axios.post(
      `${BASE_URL}/appointments`,
      {
        serviceId,
        date: testDate,
        time: '14:00',
        guests: 1,
      },
      { headers: { Cookie: userCookie } }
    );
    console.error('6. Slot Conflict Test (14:00 duplicate): FAIL (Expected 409)');
  } catch (err) {
    console.log('6. Slot Conflict Test (14:00 duplicate - 409 Conflict):', err.response?.status === 409 ? 'PASS' : 'FAIL');
  }

  // 6. Test Booking Different Slot (16:30, 3 guests -> Expected 201 Created)
  const app2 = await axios.post(
    `${BASE_URL}/appointments`,
    {
      serviceId,
      date: testDate,
      time: '16:30',
      guests: 3,
    },
    { headers: { Cookie: userCookie } }
  );
  const expectedTotal2 = 3 * testService.price;
  console.log(
    `7. Book Different Slot (16:30 - 201 Created & Total ₹${app2.data.data.totalAmount}):`,
    app2.status === 201 && app2.data.data.totalAmount === expectedTotal2 ? 'PASS' : 'FAIL'
  );
  const app2Id = app2.data.data._id;

  // 7. Get My Appointments (/api/appointments/my)
  const myApps = await axios.get(`${BASE_URL}/appointments/my`, {
    headers: { Cookie: userCookie },
  });
  console.log('8. Get My Appointments (/api/appointments/my):', myApps.data.data.length >= 2 ? 'PASS' : 'FAIL');

  // 8. Get Single Appointment (/api/appointments/:id)
  const singleApp = await axios.get(`${BASE_URL}/appointments/${app1Id}`, {
    headers: { Cookie: userCookie },
  });
  console.log('9. Owner Get Single Appointment:', singleApp.data.data._id === app1Id ? 'PASS' : 'FAIL');

  // 9. Test Unauthorized Access by Another User
  const randomEmail = `guest_app_${Date.now()}@aurelia.com`;
  const user2Res = await axios.post(`${BASE_URL}/auth/register`, {
    name: 'Different Customer',
    email: randomEmail,
    password: 'Password123',
  });
  const user2Cookie = user2Res.headers['set-cookie'][0];

  try {
    await axios.get(`${BASE_URL}/appointments/${app1Id}`, {
      headers: { Cookie: user2Cookie },
    });
    console.error('10. Security Guard: User 2 viewing User 1 appointment: FAIL (Expected 403)');
  } catch (err) {
    console.log('10. Security Guard (User 2 viewing User 1 appointment - 403 Forbidden):', err.response?.status === 403 ? 'PASS' : 'FAIL');
  }

  // 10. User Cancellation (/api/appointments/:id/cancel)
  const cancelRes = await axios.patch(
    `${BASE_URL}/appointments/${app1Id}/cancel`,
    {},
    { headers: { Cookie: userCookie } }
  );
  console.log(
    '11. User Cancellation Test (Status becomes cancelled):',
    cancelRes.data.data.appointmentStatus === 'cancelled' ? 'PASS' : 'FAIL'
  );

  // 11. Verify Cancelled Slot is Available Again!
  const availAfterCancel = await axios.get(`${BASE_URL}/appointments/check-availability`, {
    params: { serviceId, date: testDate, time: '14:00' },
  });
  console.log('12. Availability After Cancellation (Expected Available):', availAfterCancel.data.available ? 'PASS' : 'FAIL');

  // 12. Book the newly freed 14:00 slot
  const rebook = await axios.post(
    `${BASE_URL}/appointments`,
    {
      serviceId,
      date: testDate,
      time: '14:00',
      guests: 1,
    },
    { headers: { Cookie: userCookie } }
  );
  console.log('13. Rebooking Freed Slot (Expected 201 Created):', rebook.status === 201 ? 'PASS' : 'FAIL');

  // 13. Admin Get All Appointments (/api/admin/appointments)
  const adminApps = await axios.get(`${BASE_URL}/admin/appointments`, {
    headers: { Cookie: adminCookie },
  });
  console.log('14. Admin Get All Appointments (/api/admin/appointments):', adminApps.data.data.length >= 3 ? 'PASS' : 'FAIL');

  // 14. Admin Update Status (pending -> confirmed)
  const updateStatusRes = await axios.patch(
    `${BASE_URL}/admin/appointments/${app2Id}/status`,
    { status: 'confirmed' },
    { headers: { Cookie: adminCookie } }
  );
  console.log(
    '15. Admin Status Transition (pending -> confirmed):',
    updateStatusRes.data.data.appointmentStatus === 'confirmed' ? 'PASS' : 'FAIL'
  );

  // 15. Normal User Blocked from Admin Appointments API
  try {
    await axios.get(`${BASE_URL}/admin/appointments`, {
      headers: { Cookie: userCookie },
    });
    console.error('16. Normal User accessing /api/admin/appointments: FAIL (Expected 403)');
  } catch (err) {
    console.log('16. Normal User accessing /api/admin/appointments (403 Forbidden):', err.response?.status === 403 ? 'PASS' : 'FAIL');
  }

  console.log('=== ALL HOTEL APPOINTMENTS API TESTS COMPLETED SUCCESSFULLY ===');
}

runAppointmentTests();

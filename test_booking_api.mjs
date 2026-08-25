import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function runBookingTests() {
  console.log('=== STARTING HOTEL ROOM BOOKING SYSTEM API TESTS ===');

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

  // 2. Fetch Rooms to get a test Room ID
  const roomsRes = await axios.get(`${BASE_URL}/rooms`);
  const testRoom = roomsRes.data.data[0];
  const roomId = testRoom._id;
  console.log(`3. Target Test Room: "${testRoom.name}" (ID: ${roomId}, Price: ₹${testRoom.price})`);

  const offset = Math.floor(Math.random() * 500) + 100;
  const d1 = new Date();
  d1.setDate(d1.getDate() + offset);
  const d2 = new Date(d1);
  d2.setDate(d2.getDate() + 5);

  const checkIn1 = d1.toISOString().split('T')[0];
  const checkOut1 = d2.toISOString().split('T')[0];

  // 3. Real-time availability test before booking
  const availBefore = await axios.get(`${BASE_URL}/bookings/check-availability`, {
    params: { roomId, checkIn: checkIn1, checkOut: checkOut1 },
  });
  console.log('4. Initial Availability Check (Expected Available):', availBefore.data.available ? 'PASS' : 'FAIL');

  // 4. Create Initial Booking (5 nights)
  const booking1 = await axios.post(
    `${BASE_URL}/bookings`,
    {
      roomId,
      checkIn: checkIn1,
      checkOut: checkOut1,
      guests: 2,
    },
    { headers: { Cookie: userCookie } }
  );

  const expectedTotal = 5 * testRoom.price;
  console.log(
    '5. Create Initial Booking (201 Created & Server Calculated Price ₹' + booking1.data.data.totalAmount + '):',
    booking1.status === 201 && booking1.data.data.totalAmount === expectedTotal ? 'PASS' : 'FAIL'
  );
  const booking1Id = booking1.data.data._id;

  // 5. Test Overlap: Partial overlap (Expected 409 Conflict)
  const overlapD1 = new Date(d1);
  overlapD1.setDate(overlapD1.getDate() - 1);
  const overlapD2 = new Date(d1);
  overlapD2.setDate(overlapD2.getDate() + 2);

  try {
    await axios.post(
      `${BASE_URL}/bookings`,
      {
        roomId,
        checkIn: overlapD1.toISOString().split('T')[0],
        checkOut: overlapD2.toISOString().split('T')[0],
        guests: 1,
      },
      { headers: { Cookie: userCookie } }
    );
    console.error('6. Overlap Conflict Test: FAIL (Expected 409)');
  } catch (err) {
    console.log('6. Overlap Conflict Test (409 Conflict):', err.response?.status === 409 ? 'PASS' : 'FAIL');
  }

  // 6. Test Non-overlapping Booking: Later dates
  const nextD1 = new Date(d2);
  nextD1.setDate(nextD1.getDate() + 1);
  const nextD2 = new Date(nextD1);
  nextD2.setDate(nextD2.getDate() + 3);

  const booking2 = await axios.post(
    `${BASE_URL}/bookings`,
    {
      roomId,
      checkIn: nextD1.toISOString().split('T')[0],
      checkOut: nextD2.toISOString().split('T')[0],
      guests: testRoom.capacity || 2,
    },
    { headers: { Cookie: userCookie } }
  );
  console.log('7. Non-overlapping Booking Creation (201 Created):', booking2.status === 201 ? 'PASS' : 'FAIL');
  const booking2Id = booking2.data.data._id;

  // 7. Get My Bookings (/api/bookings/my)
  const myBookings = await axios.get(`${BASE_URL}/bookings/my`, {
    headers: { Cookie: userCookie },
  });
  console.log('8. Get My Bookings (/api/bookings/my):', myBookings.data.data.length >= 2 ? 'PASS' : 'FAIL');

  // 8. Get Single Booking (/api/bookings/:id)
  const singleBooking = await axios.get(`${BASE_URL}/bookings/${booking1Id}`, {
    headers: { Cookie: userCookie },
  });
  console.log('9. Owner Get Single Booking:', singleBooking.data.data._id === booking1Id ? 'PASS' : 'FAIL');

  // 9. Test Unauthorized Access by Another User
  const randomEmail = `guest_test_${Date.now()}@aurelia.com`;
  const user2Res = await axios.post(`${BASE_URL}/auth/register`, {
    name: 'Different Guest',
    email: randomEmail,
    password: 'Password123',
  });
  const user2Cookie = user2Res.headers['set-cookie'][0];

  try {
    await axios.get(`${BASE_URL}/bookings/${booking1Id}`, {
      headers: { Cookie: user2Cookie },
    });
    console.error('10. Security Guard: User 2 viewing User 1 booking: FAIL (Expected 403)');
  } catch (err) {
    console.log('10. Security Guard (User 2 viewing User 1 booking - 403 Forbidden):', err.response?.status === 403 ? 'PASS' : 'FAIL');
  }

  // 10. User Cancellation (/api/bookings/:id/cancel)
  const cancelRes = await axios.patch(
    `${BASE_URL}/bookings/${booking1Id}/cancel`,
    {},
    { headers: { Cookie: userCookie } }
  );
  console.log(
    '11. User Cancellation Test (Status becomes cancelled):',
    cancelRes.data.data.bookingStatus === 'cancelled' ? 'PASS' : 'FAIL'
  );

  // 11. Verify Cancelled Range is Available Again!
  const availAfterCancel = await axios.get(`${BASE_URL}/bookings/check-availability`, {
    params: { roomId, checkIn: checkIn1, checkOut: checkOut1 },
  });
  console.log('12. Availability After Cancellation (Expected Available):', availAfterCancel.data.available ? 'PASS' : 'FAIL');

  // 12. Rebooking the freed dates
  const rebook = await axios.post(
    `${BASE_URL}/bookings`,
    {
      roomId,
      checkIn: checkIn1,
      checkOut: checkOut1,
      guests: 1,
    },
    { headers: { Cookie: userCookie } }
  );
  console.log('13. Rebooking Freed Range (Expected 201 Created):', rebook.status === 201 ? 'PASS' : 'FAIL');

  // 13. Admin Get All Bookings (/api/admin/bookings)
  const adminBookings = await axios.get(`${BASE_URL}/admin/bookings`, {
    headers: { Cookie: adminCookie },
  });
  console.log('14. Admin Get All Bookings (/api/admin/bookings):', adminBookings.data.data.length >= 3 ? 'PASS' : 'FAIL');

  // 14. Admin Update Status (pending -> confirmed)
  const updateStatusRes = await axios.patch(
    `${BASE_URL}/admin/bookings/${booking2Id}/status`,
    { status: 'confirmed' },
    { headers: { Cookie: adminCookie } }
  );
  console.log(
    '15. Admin Status Transition (pending -> confirmed):',
    updateStatusRes.data.data.bookingStatus === 'confirmed' ? 'PASS' : 'FAIL'
  );

  // 15. Normal User Blocked from Admin Bookings API
  try {
    await axios.get(`${BASE_URL}/admin/bookings`, {
      headers: { Cookie: userCookie },
    });
    console.error('16. Normal User accessing /api/admin/bookings: FAIL (Expected 403)');
  } catch (err) {
    console.log('16. Normal User accessing /api/admin/bookings (403 Forbidden):', err.response?.status === 403 ? 'PASS' : 'FAIL');
  }

  console.log('=== ALL HOTEL ROOM BOOKING API TESTS COMPLETED SUCCESSFULLY ===');
}

runBookingTests();

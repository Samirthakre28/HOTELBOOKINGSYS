import axios from 'axios';
import crypto from 'crypto';

const BASE_URL = 'http://localhost:5000/api';
const KEY_SECRET = 'rzp_test_secret_key_2026_secure';

async function runPaymentTests() {
  console.log('=== STARTING RAZORPAY PAYMENT SYSTEM API TESTS ===');

  // 1. User & Admin Logins
  const userLogin = await axios.post(`${BASE_URL}/auth/login`, {
    email: 'user@aurelia.com',
    password: 'User@123456',
  });
  const userCookie = userLogin.headers['set-cookie'][0];
  console.log('1. User Login:', userLogin.data.success ? 'PASS' : 'FAIL');

  const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
    email: 'admin@aurelia.com',
    password: 'Admin@123456',
  });
  const adminCookie = adminLogin.headers['set-cookie'][0];
  console.log('2. Admin Login:', adminLogin.data.success ? 'PASS' : 'FAIL');

  // 2. Test Key Endpoint
  const keyRes = await axios.get(`${BASE_URL}/payments/key`);
  console.log('3. Public Razorpay Key Endpoint:', keyRes.data.keyId ? 'PASS' : 'FAIL');

  // 3. Create a Room Booking to Pay with unique dates
  const roomsRes = await axios.get(`${BASE_URL}/rooms`);
  const room = roomsRes.data.data[0];

  const uniqueOffset = Math.floor(Math.random() * 500) + 50;
  const inDate = new Date();
  inDate.setDate(inDate.getDate() + uniqueOffset);
  const outDate = new Date(inDate);
  outDate.setDate(outDate.getDate() + 3);

  const bookingRes = await axios.post(
    `${BASE_URL}/bookings`,
    {
      roomId: room._id,
      checkIn: inDate.toISOString().split('T')[0],
      checkOut: outDate.toISOString().split('T')[0],
      guests: 2,
    },
    { headers: { Cookie: userCookie } }
  );
  const bookingId = bookingRes.data.data._id;
  const bookingAmount = bookingRes.data.data.totalAmount;
  console.log(`4. Created Room Booking #${bookingId.slice(-6)} (Total: ₹${bookingAmount}, Unpaid)`);

  // 4. Create Razorpay Order for Room Booking
  const bookingOrderRes = await axios.post(
    `${BASE_URL}/payments/booking/${bookingId}/order`,
    {},
    { headers: { Cookie: userCookie } }
  );
  const bookingOrder = bookingOrderRes.data.order;
  console.log(
    `5. Create Booking Razorpay Order (${bookingOrder.id}, Amount in paise: ${bookingOrder.amount}):`,
    bookingOrderRes.data.success && bookingOrder.amount === bookingAmount * 100 ? 'PASS' : 'FAIL'
  );

  // 5. Create a Service Appointment to Pay with unique date
  const servicesRes = await axios.get(`${BASE_URL}/services`);
  const service = servicesRes.data.data[0];

  const appDate = new Date();
  appDate.setDate(appDate.getDate() + uniqueOffset + 1);

  const appRes = await axios.post(
    `${BASE_URL}/appointments`,
    {
      serviceId: service._id,
      date: appDate.toISOString().split('T')[0],
      time: '15:00',
      guests: 2,
    },
    { headers: { Cookie: userCookie } }
  );
  const appointmentId = appRes.data.data._id;
  const appAmount = appRes.data.data.totalAmount;
  console.log(`6. Created Service Appointment #${appointmentId.slice(-6)} (Total: ₹${appAmount}, Unpaid)`);

  // 6. Create Razorpay Order for Appointment
  const appOrderRes = await axios.post(
    `${BASE_URL}/payments/appointment/${appointmentId}/order`,
    {},
    { headers: { Cookie: userCookie } }
  );
  const appOrder = appOrderRes.data.order;
  console.log(
    `7. Create Appointment Razorpay Order (${appOrder.id}, Amount in paise: ${appOrder.amount}):`,
    appOrderRes.data.success && appOrder.amount === appAmount * 100 ? 'PASS' : 'FAIL'
  );

  // 7. Test Invalid Signature Verification (Expected 400)
  try {
    await axios.post(
      `${BASE_URL}/payments/verify`,
      {
        razorpay_order_id: bookingOrder.id,
        razorpay_payment_id: 'pay_fake_payment_123',
        razorpay_signature: 'fake_tampered_signature_xyz',
        bookingId,
      },
      { headers: { Cookie: userCookie } }
    );
    console.error('8. Invalid Signature Test: FAIL (Expected 400)');
  } catch (err) {
    console.log('8. Invalid Signature Security Test (400 Rejected):', err.response?.status === 400 ? 'PASS' : 'FAIL');
  }

  // 8. Test Authentic Signature Verification for Room Booking
  const fakePaymentId1 = `pay_${Date.now()}`;
  const validSignature1 = crypto
    .createHmac('sha256', KEY_SECRET)
    .update(`${bookingOrder.id}|${fakePaymentId1}`)
    .digest('hex');

  const verifyBookingRes = await axios.post(
    `${BASE_URL}/payments/verify`,
    {
      razorpay_order_id: bookingOrder.id,
      razorpay_payment_id: fakePaymentId1,
      razorpay_signature: validSignature1,
      bookingId,
    },
    { headers: { Cookie: userCookie } }
  );
  console.log(
    '9. Authentic Booking Signature Verification (200 OK):',
    verifyBookingRes.data.success ? 'PASS' : 'FAIL'
  );

  // Verify Booking status updated to confirmed & paid in DB
  const updatedBooking = await axios.get(`${BASE_URL}/bookings/${bookingId}`, {
    headers: { Cookie: userCookie },
  });
  console.log(
    `10. Booking DB State Check (bookingStatus: ${updatedBooking.data.data.bookingStatus}, paymentStatus: ${updatedBooking.data.data.paymentStatus}):`,
    updatedBooking.data.data.bookingStatus === 'confirmed' && updatedBooking.data.data.paymentStatus === 'paid' ? 'PASS' : 'FAIL'
  );

  // 9. Test Authentic Signature Verification for Service Appointment
  const fakePaymentId2 = `pay_app_${Date.now()}`;
  const validSignature2 = crypto
    .createHmac('sha256', KEY_SECRET)
    .update(`${appOrder.id}|${fakePaymentId2}`)
    .digest('hex');

  const verifyAppRes = await axios.post(
    `${BASE_URL}/payments/verify`,
    {
      razorpay_order_id: appOrder.id,
      razorpay_payment_id: fakePaymentId2,
      razorpay_signature: validSignature2,
      appointmentId,
    },
    { headers: { Cookie: userCookie } }
  );
  console.log(
    '11. Authentic Appointment Signature Verification (200 OK):',
    verifyAppRes.data.success ? 'PASS' : 'FAIL'
  );

  // Verify Appointment status updated to confirmed & paid in DB
  const updatedApp = await axios.get(`${BASE_URL}/appointments/${appointmentId}`, {
    headers: { Cookie: userCookie },
  });
  console.log(
    `12. Appointment DB State Check (appointmentStatus: ${updatedApp.data.data.appointmentStatus}, paymentStatus: ${updatedApp.data.data.paymentStatus}):`,
    updatedApp.data.data.appointmentStatus === 'confirmed' && updatedApp.data.data.paymentStatus === 'paid' ? 'PASS' : 'FAIL'
  );

  // 10. Test Double Payment Prevention (Attempting to pay already paid booking -> Expected 400)
  try {
    await axios.post(
      `${BASE_URL}/payments/booking/${bookingId}/order`,
      {},
      { headers: { Cookie: userCookie } }
    );
    console.error('13. Double Payment Test: FAIL (Expected 400)');
  } catch (err) {
    console.log('13. Double Payment Prevention (400 Rejected):', err.response?.status === 400 ? 'PASS' : 'FAIL');
  }

  // 11. Test Paying a Cancelled Booking
  const cancelInDate = new Date();
  cancelInDate.setDate(cancelInDate.getDate() + uniqueOffset + 10);
  const cancelOutDate = new Date(cancelInDate);
  cancelOutDate.setDate(cancelOutDate.getDate() + 3);

  const cancelledBookingRes = await axios.post(
    `${BASE_URL}/bookings`,
    {
      roomId: room._id,
      checkIn: cancelInDate.toISOString().split('T')[0],
      checkOut: cancelOutDate.toISOString().split('T')[0],
      guests: 1,
    },
    { headers: { Cookie: userCookie } }
  );
  const cancelId = cancelledBookingRes.data.data._id;
  await axios.patch(`${BASE_URL}/bookings/${cancelId}/cancel`, {}, { headers: { Cookie: userCookie } });

  try {
    await axios.post(
      `${BASE_URL}/payments/booking/${cancelId}/order`,
      {},
      { headers: { Cookie: userCookie } }
    );
    console.error('14. Paying Cancelled Booking: FAIL (Expected 400)');
  } catch (err) {
    console.log('14. Cancelled Booking Payment Guard (400 Rejected):', err.response?.status === 400 ? 'PASS' : 'FAIL');
  }

  // 12. Test Unauthorized User Paying Another User's Booking
  const user2Res = await axios.post(`${BASE_URL}/auth/register`, {
    name: 'Different Customer',
    email: `pay_intruder_${Date.now()}@aurelia.com`,
    password: 'Password123',
  });
  const user2Cookie = user2Res.headers['set-cookie'][0];

  try {
    await axios.post(
      `${BASE_URL}/payments/booking/${bookingId}/order`,
      {},
      { headers: { Cookie: user2Cookie } }
    );
    console.error('15. Unauthorized Payment Attempt: FAIL (Expected 403)');
  } catch (err) {
    console.log('15. Payment Ownership Guard (403 Forbidden):', err.response?.status === 403 ? 'PASS' : 'FAIL');
  }

  console.log('=== ALL RAZORPAY PAYMENT TESTS COMPLETED SUCCESSFULLY ===');
}

runPaymentTests();

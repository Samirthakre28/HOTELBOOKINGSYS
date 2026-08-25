import mongoose from 'mongoose';
import Payment from '../models/paymentModel.js';
import Booking from '../models/bookingModel.js';
import Appointment from '../models/appointmentModel.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../services/razorpayService.js';

/**
 * @desc    Get public Razorpay Key ID
 * @route   GET /api/payments/key
 * @access  Public
 */
export const getRazorpayKey = async (req, res) => {
  return res.status(200).json({
    success: true,
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag',
  });
};

/**
 * @desc    Create Razorpay Order for a room booking
 * @route   POST /api/payments/booking/:bookingId/order
 * @access  Private (Owner or Admin)
 */
export const createBookingOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Booking ID format',
      });
    }

    const booking = await Booking.findById(bookingId).populate('room');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Ownership check
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create payment for this booking',
      });
    }

    // State validations
    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot process payment for a cancelled booking',
      });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been completed for this booking',
      });
    }

    // Trusted backend amount
    const amount = booking.totalAmount;
    const receipt = `bk_${booking._id.toString().slice(-8)}`;

    const order = await createRazorpayOrder(amount, 'INR', receipt);

    // Save payment log
    await Payment.create({
      user: req.user._id,
      booking: booking._id,
      razorpayOrderId: order.id,
      amount,
      currency: order.currency || 'INR',
      status: 'created',
    });

    // Update booking with active order ID
    booking.razorpayOrderId = order.id;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Razorpay order created successfully',
      order,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag',
      booking: {
        _id: booking._id,
        roomName: booking.room?.name,
        totalAmount: booking.totalAmount,
        guests: booking.guests,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create Razorpay Order for a service appointment
 * @route   POST /api/payments/appointment/:appointmentId/order
 * @access  Private (Owner or Admin)
 */
export const createAppointmentOrder = async (req, res, next) => {
  try {
    const { appointmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Appointment ID format',
      });
    }

    const appointment = await Appointment.findById(appointmentId).populate('service');
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Ownership check
    if (appointment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create payment for this appointment',
      });
    }

    // State validations
    if (appointment.appointmentStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot process payment for a cancelled appointment',
      });
    }

    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been completed for this appointment',
      });
    }

    // Trusted backend amount
    const amount = appointment.totalAmount;
    const receipt = `ap_${appointment._id.toString().slice(-8)}`;

    const order = await createRazorpayOrder(amount, 'INR', receipt);

    // Save payment log
    await Payment.create({
      user: req.user._id,
      appointment: appointment._id,
      razorpayOrderId: order.id,
      amount,
      currency: order.currency || 'INR',
      status: 'created',
    });

    // Update appointment with active order ID
    appointment.razorpayOrderId = order.id;
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Razorpay order created successfully',
      order,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_1DP5mmOlF5G5ag',
      appointment: {
        _id: appointment._id,
        serviceName: appointment.service?.name,
        totalAmount: appointment.totalAmount,
        guests: appointment.guests,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify cryptographic HMAC-SHA256 signature for Razorpay payment
 * @route   POST /api/payments/verify
 * @access  Private (Authenticated User)
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
      appointmentId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required Razorpay payment response credentials',
      });
    }

    // Cryptographic signature check on the server
    const isAuthentic = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isAuthentic) {
      // Log payment failure
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed' }
      );

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid cryptographic signature',
      });
    }

    // Signature verified successfully -> update Payment record
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        status: 'paid',
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      },
      { new: true }
    );

    // Update Room Booking if applicable
    if (bookingId && mongoose.Types.ObjectId.isValid(bookingId)) {
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking record not found for payment verification',
        });
      }
      if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to verify payment for this reservation',
        });
      }
      booking.paymentStatus = 'paid';
      booking.bookingStatus = 'confirmed';
      booking.razorpayPaymentId = razorpay_payment_id;
      booking.razorpaySignature = razorpay_signature;
      await booking.save();
    }

    // Update Appointment if applicable
    if (appointmentId && mongoose.Types.ObjectId.isValid(appointmentId)) {
      const appointment = await Appointment.findById(appointmentId);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment record not found for payment verification',
        });
      }
      if (appointment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to verify payment for this appointment',
        });
      }
      appointment.paymentStatus = 'paid';
      appointment.appointmentStatus = 'confirmed';
      appointment.razorpayPaymentId = razorpay_payment_id;
      appointment.razorpaySignature = razorpay_signature;
      await appointment.save();
    }

    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        status: 'paid',
      },
    });
  } catch (error) {
    next(error);
  }
};

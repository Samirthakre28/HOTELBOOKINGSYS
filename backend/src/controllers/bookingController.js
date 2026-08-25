import mongoose from 'mongoose';
import Booking from '../models/bookingModel.js';
import Room from '../models/roomModel.js';

/**
 * @desc    Create a new room booking
 * @route   POST /api/bookings
 * @access  Private (Authenticated User)
 */
export const createBooking = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut, guests } = req.body;

    // 1. Basic field presence validation
    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Please provide roomId, checkIn, and checkOut dates',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Room ID format',
      });
    }

    // 2. Room lookup and existence validation
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room sanctuary not found',
      });
    }

    if (room.status === 'unavailable') {
      return res.status(400).json({
        success: false,
        message: 'This luxury sanctuary is currently unavailable for bookings',
      });
    }

    // 3. Date validation
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);

    if (isNaN(inDate.getTime()) || isNaN(outDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid check-in or check-out date format',
      });
    }

    // Normalized today date at 00:00:00
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const normalizedIn = new Date(inDate);
    normalizedIn.setHours(0, 0, 0, 0);

    if (normalizedIn < today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past',
      });
    }

    if (inDate >= outDate) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be strictly after check-in date',
      });
    }

    // 4. Guest capacity validation
    const guestCount = Number(guests) || 1;
    if (guestCount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Guest count must be at least 1 person',
      });
    }

    if (guestCount > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Guest count exceeds maximum room capacity of ${room.capacity} guests`,
      });
    }

    // 5. Date overlap availability verification
    const conflictingBooking = await Booking.findOne({
      room: roomId,
      bookingStatus: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });

    if (conflictingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This room is already reserved for the selected dates. Please choose another date range.',
      });
    }

    // 6. Backend-calculated trusted pricing
    const diffTime = Math.abs(outDate - inDate);
    const numberOfNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (numberOfNights < 1) {
      return res.status(400).json({
        success: false,
        message: 'Booking duration must be at least 1 night',
      });
    }

    const totalAmount = numberOfNights * Number(room.price);

    // 7. Create booking record
    const booking = await Booking.create({
      user: req.user._id,
      room: roomId,
      checkIn: inDate,
      checkOut: outDate,
      guests: guestCount,
      totalAmount,
      bookingStatus: 'pending',
      paymentStatus: 'unpaid',
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('room')
      .populate('user', 'name email phone');

    return res.status(201).json({
      success: true,
      message: 'Room reservation created successfully',
      data: populatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check real-time room availability for a date range
 * @route   GET /api/bookings/check-availability
 * @access  Public
 */
export const checkAvailability = async (req, res, next) => {
  try {
    const { roomId, checkIn, checkOut } = req.query;

    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Please provide roomId, checkIn, and checkOut in query parameters',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Room ID format',
      });
    }

    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);

    if (isNaN(inDate.getTime()) || isNaN(outDate.getTime()) || inDate >= outDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date selection',
      });
    }

    const conflict = await Booking.findOne({
      room: roomId,
      bookingStatus: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });

    const isAvailable = !conflict;

    return res.status(200).json({
      success: true,
      available: isAvailable,
      message: isAvailable ? 'Room is available for selected dates' : 'Room is unavailable for selected dates',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all bookings for the currently authenticated user
 * @route   GET /api/bookings/my
 * @access  Private (Authenticated User)
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('room')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single booking by ID (accessible by owner or admin)
 * @route   GET /api/bookings/:id
 * @access  Private (Owner or Admin)
 */
export const getBookingById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Booking ID format',
      });
    }

    const booking = await Booking.findById(req.params.id)
      .populate('room')
      .populate('user', 'name email phone role');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Ownership check: User must own the booking OR be an Admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this booking record',
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel user's own booking (soft cancel)
 * @route   PATCH /api/bookings/:id/cancel
 * @access  Private (Owner or Admin)
 */
export const cancelBooking = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Booking ID format',
      });
    }

    const booking = await Booking.findById(req.params.id);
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
        message: 'Not authorized to cancel this booking',
      });
    }

    // Status transition validation
    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled',
      });
    }

    if (booking.bookingStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed bookings cannot be cancelled',
      });
    }

    booking.bookingStatus = 'cancelled';
    await booking.save();

    const updatedBooking = await Booking.findById(booking._id)
      .populate('room')
      .populate('user', 'name email phone');

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: updatedBooking,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer bookings (Admin view)
 * @route   GET /api/admin/bookings
 * @access  Private (Admin Only)
 */
export const getAllBookingsAdmin = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('room')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update booking status by administrator
 * @route   PATCH /api/admin/bookings/:id/status
 * @access  Private (Admin Only)
 */
export const updateBookingStatusAdmin = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Booking ID format',
      });
    }

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid values: ${validStatuses.join(', ')}`,
      });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Validate status transition rules
    const current = booking.bookingStatus;
    const allowedTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      cancelled: [],
      completed: [],
    };

    if (current === status) {
      return res.status(200).json({
        success: true,
        message: `Booking is already ${status}`,
        data: booking,
      });
    }

    if (!allowedTransitions[current] || !allowedTransitions[current].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${current}' to '${status}'`,
      });
    }

    booking.bookingStatus = status;
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate('room')
      .populate('user', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

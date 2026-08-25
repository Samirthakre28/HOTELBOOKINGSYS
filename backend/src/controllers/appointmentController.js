import mongoose from 'mongoose';
import Appointment from '../models/appointmentModel.js';
import Service from '../models/serviceModel.js';

/**
 * @desc    Create a new service appointment
 * @route   POST /api/appointments
 * @access  Private (Authenticated User)
 */
export const createAppointment = async (req, res, next) => {
  try {
    const { serviceId, date, time, guests, notes } = req.body;

    // 1. Basic field presence validation
    if (!serviceId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide serviceId, date, and time slot',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Service ID format',
      });
    }

    // 2. Service lookup
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Hotel service experience not found',
      });
    }

    if (service.status === 'unavailable') {
      return res.status(400).json({
        success: false,
        message: 'This hotel service is currently unavailable for appointments',
      });
    }

    // 3. Date validation
    const appDate = new Date(date);
    if (isNaN(appDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const normalizedDate = new Date(appDate);
    normalizedDate.setHours(0, 0, 0, 0);

    if (normalizedDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Appointment date cannot be in the past',
      });
    }

    // 4. Guest validation
    const guestCount = Number(guests) || 1;
    if (guestCount < 1) {
      return res.status(400).json({
        success: false,
        message: 'Guest count must be at least 1 person',
      });
    }

    // 5. Service slot availability check
    const startOfDay = new Date(normalizedDate);
    const endOfDay = new Date(normalizedDate);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const formattedTime = time.trim();

    const conflictingAppointment = await Appointment.findOne({
      service: serviceId,
      date: { $gte: startOfDay, $lt: endOfDay },
      time: formattedTime,
      appointmentStatus: { $in: ['pending', 'confirmed'] },
    });

    if (conflictingAppointment) {
      return res.status(409).json({
        success: false,
        message: 'This service is unavailable for the selected time.',
      });
    }

    // 6. Backend-calculated trusted pricing
    const totalAmount = Number(service.price) * guestCount;

    // 7. Create appointment record
    const appointment = await Appointment.create({
      user: req.user._id,
      service: serviceId,
      date: normalizedDate,
      time: formattedTime,
      guests: guestCount,
      totalAmount,
      appointmentStatus: 'pending',
      paymentStatus: 'unpaid',
      notes: notes || '',
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('service')
      .populate('user', 'name email phone');

    return res.status(201).json({
      success: true,
      message: 'Service appointment created successfully',
      data: populatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check real-time slot availability for a service
 * @route   GET /api/appointments/check-availability
 * @access  Public
 */
export const checkAppointmentAvailability = async (req, res, next) => {
  try {
    const { serviceId, date, time } = req.query;

    if (!serviceId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'Please provide serviceId, date, and time in query parameters',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Service ID format',
      });
    }

    const appDate = new Date(date);
    if (isNaN(appDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format',
      });
    }

    const normalizedDate = new Date(appDate);
    normalizedDate.setHours(0, 0, 0, 0);

    const startOfDay = new Date(normalizedDate);
    const endOfDay = new Date(normalizedDate);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const conflict = await Appointment.findOne({
      service: serviceId,
      date: { $gte: startOfDay, $lt: endOfDay },
      time: time.trim(),
      appointmentStatus: { $in: ['pending', 'confirmed'] },
    });

    const isAvailable = !conflict;

    return res.status(200).json({
      success: true,
      available: isAvailable,
      message: isAvailable
        ? 'Service slot is available.'
        : 'This service is unavailable for the selected time.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all appointments for the currently authenticated user
 * @route   GET /api/appointments/my
 * @access  Private (Authenticated User)
 */
export const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ user: req.user._id })
      .populate('service')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single appointment by ID (owner or admin)
 * @route   GET /api/appointments/:id
 * @access  Private (Owner or Admin)
 */
export const getAppointmentById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Appointment ID format',
      });
    }

    const appointment = await Appointment.findById(req.params.id)
      .populate('service')
      .populate('user', 'name email phone role');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Ownership verification
    if (appointment.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment record',
      });
    }

    return res.status(200).json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel user's own appointment
 * @route   PATCH /api/appointments/:id/cancel
 * @access  Private (Owner or Admin)
 */
export const cancelAppointment = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Appointment ID format',
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    // Ownership verification
    if (appointment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment',
      });
    }

    if (appointment.appointmentStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Appointment is already cancelled',
      });
    }

    if (appointment.appointmentStatus === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Completed appointments cannot be cancelled',
      });
    }

    appointment.appointmentStatus = 'cancelled';
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('service')
      .populate('user', 'name email phone');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer appointments (Admin view)
 * @route   GET /api/admin/appointments
 * @access  Private (Admin Only)
 */
export const getAllAppointmentsAdmin = async (req, res, next) => {
  try {
    const appointments = await Appointment.find()
      .populate('service')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update appointment status by administrator
 * @route   PATCH /api/admin/appointments/:id/status
 * @access  Private (Admin Only)
 */
export const updateAppointmentStatusAdmin = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Appointment ID format',
      });
    }

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Valid values: ${validStatuses.join(', ')}`,
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    const current = appointment.appointmentStatus;
    const allowedTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      cancelled: [],
      completed: [],
    };

    if (current === status) {
      return res.status(200).json({
        success: true,
        message: `Appointment is already ${status}`,
        data: appointment,
      });
    }

    if (!allowedTransitions[current] || !allowedTransitions[current].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${current}' to '${status}'`,
      });
    }

    appointment.appointmentStatus = status;
    await appointment.save();

    const updated = await Appointment.findById(appointment._id)
      .populate('service')
      .populate('user', 'name email phone');

    return res.status(200).json({
      success: true,
      message: `Appointment status updated to ${status}`,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

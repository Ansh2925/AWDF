const express = require('express');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

const STATUS_SEQUENCE = ['booked', 'checked-in', 'in-consultation', 'completed'];

function toUtcMidnight(dateValue) {
  const d = new Date(dateValue);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function generateAppointmentNo() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `MS${Date.now()}${randomDigits}`;
}

// POST /api/v1/appointments (Patient)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType } = req.body;

      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable',
        });
      }

      const normalizedDate = toUtcMidnight(date);

      const clash = await Appointment.findOne({
        doctorId,
        date: normalizedDate,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (clash) {
        return res.status(409).json({
          success: false,
          message: 'This doctor and time slot are already booked',
        });
      }

      const fee =
        visitType === 'video'
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointment = await Appointment.create({
        appointmentNo: generateAppointmentNo(),
        patientId: req.user.id,
        doctorId,
        date: normalizedDate,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      // Emit asynchronous background reminder event without awaiting it
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: normalizedDate.toISOString().split('T')[0],
        timeSlot,
      });

      return res.status(201).json({
        success: true,
        appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/appointments/my (Patient: own bookings; Doctor: appointments assigned to this doctor)
router.get('/my', authGuard, authorize('patient', 'doctor'), async (req, res, next) => {
  try {
    if (req.user.role === 'doctor') {
      const doctorUser = await User.findById(req.user.id);
      if (!doctorUser) {
        return res.status(404).json({
          success: false,
          message: 'Doctor user account not found',
        });
      }

      const doctorProfile = await Doctor.findOne({ name: doctorUser.name });
      if (!doctorProfile) {
        return res.status(200).json({
          success: true,
          appointments: [],
        });
      }

      const appointments = await Appointment.find({ doctorId: doctorProfile._id })
        .sort({ date: -1, createdAt: -1 })
        .populate('doctorId', 'name specialization')
        .populate('patientId', 'name email phone');

      return res.status(200).json({
        success: true,
        appointments,
      });
    }

    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (Doctor only — forward-only transitions)
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found',
        });
      }

      const currentIndex = STATUS_SEQUENCE.indexOf(appointment.status);
      if (currentIndex === -1 || currentIndex === STATUS_SEQUENCE.length - 1) {
        return res.status(400).json({
          success: false,
          message: `Cannot advance status from '${appointment.status}'`,
        });
      }

      const nextAllowedStatus = STATUS_SEQUENCE[currentIndex + 1];
      if (req.body?.status && req.body.status !== nextAllowedStatus) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition. Next allowed status is '${nextAllowedStatus}'`,
        });
      }

      appointment.status = nextAllowedStatus;
      await appointment.save();

      return res.status(200).json({
        success: true,
        appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;

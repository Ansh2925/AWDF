import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function fetchDoctors() {
      setLoadingDoctors(true);
      setErrorMsg('');
      try {
        const response = await fetch(`${API_URL}/api/v1/doctors`);
        const data = await response.json();

        if (!response.ok) {
          setErrorMsg(data.message || 'Failed to load doctors.');
          return;
        }

        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch {
        setErrorMsg('Unable to fetch doctors. Please ensure the server is running.');
      } finally {
        setLoadingDoctors(false);
      }
    }

    fetchDoctors();
  }, []);

  // Derived directly during render (not stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!doctorId) {
      setErrorMsg('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(data.message || 'Could not book appointment.');
        return;
      }

      const createdNo = data.appointment?.appointmentNo || data.appointmentNo;
      setSuccessMsg(`Appointment booked successfully! Appointment No: ${createdNo}`);
    } catch {
      setErrorMsg('Network error while booking appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h1>Book an Appointment</h1>
      <p>Select a doctor, preferred date, time slot, and visit type.</p>

      {loadingDoctors && (
        <p role="status" aria-live="polite">
          Loading available doctors…
        </p>
      )}

      {successMsg && (
        <div className="alert alert-success" role="status" aria-live="polite">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          {errorMsg}
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="doctor">Doctor</label>
          <select
            id="doctor"
            name="doctor"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={loadingDoctors || doctors.length === 0}
            required
          >
            {doctors.length === 0 ? (
              <option value="">No doctors available</option>
            ) : (
              doctors.map((doc) => (
                <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Appointment Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={date}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="timeSlot">Time Slot</label>
          <select
            id="timeSlot"
            name="timeSlot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            required
          >
            {ALLOWED_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="form-fieldset">
          <legend>Visit Type</legend>
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="in-person"
              checked={visitType === 'in-person'}
              onChange={(e) => setVisitType(e.target.value)}
            />
            In-Person (100% fee)
          </label>
          <label className="radio-option">
            <input
              type="radio"
              name="visitType"
              value="video"
              checked={visitType === 'video'}
              onChange={(e) => setVisitType(e.target.value)}
            />
            Video (80% fee)
          </label>
        </fieldset>

        <div className="fee-banner" aria-live="polite">
          Payable fee: ₹{payableFee}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting || loadingDoctors || !doctorId}
        >
          {submitting ? 'Booking…' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}

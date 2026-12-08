import { useState } from 'react';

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

const SAMPLE_DOCTORS = [
  { _id: 'doc-1', name: 'Dr. Aarav Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { _id: 'doc-2', name: 'Dr. Priya Shah', specialization: 'Dermatology', consultationFee: 400, isAvailable: true },
  { _id: 'doc-3', name: 'Dr. Rohan Patel', specialization: 'Orthopedics', consultationFee: 600, isAvailable: false },
];

export default function BookAppointmentPage() {
  const [doctorId, setDoctorId] = useState(SAMPLE_DOCTORS[0]._id);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [message, setMessage] = useState('');

  // Derived directly during render (not stored in separate state)
  const selectedDoctor = SAMPLE_DOCTORS.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!selectedDoctor) {
      return;
    }
    setMessage(
      `Preview booking for ${selectedDoctor.name} on ${date} at ${timeSlot} (${visitType}) — Payable fee: ₹${payableFee}`
    );
  }

  return (
    <section className="card">
      <h1>Book an Appointment</h1>
      <p>Select a doctor, preferred date, time slot, and visit type.</p>

      {message && (
        <div className="alert alert-success" role="status" aria-live="polite">
          {message}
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
            required
          >
            {SAMPLE_DOCTORS.map((doc) => (
              <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                {!doc.isAvailable ? ' [Unavailable]' : ''}
              </option>
            ))}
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

        <button type="submit" className="btn btn-primary">
          Confirm Booking
        </button>
      </form>
    </section>
  );
}

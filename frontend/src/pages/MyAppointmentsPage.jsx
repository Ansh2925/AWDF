import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const INITIAL_SAMPLE_APPOINTMENTS = [
  {
    _id: '1',
    appointmentNo: 'MS17001',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-10T00:00:00.000Z',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    _id: '2',
    appointmentNo: 'MS17002',
    doctorName: 'Dr. Priya Shah',
    date: '2026-12-09T00:00:00.000Z',
    timeSlot: '11:00',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 400,
  },
  {
    _id: '3',
    appointmentNo: 'MS17003',
    doctorName: 'Dr. Aarav Mehta',
    date: '2026-12-08T00:00:00.000Z',
    timeSlot: '10:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 500,
  },
];

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_SAMPLE_APPOINTMENTS);

  function handleCancel(appointmentNo) {
    setAppointments((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo ? { ...item, status: 'cancelled' } : item
      )
    );
  }

  return (
    <section>
      <h1>My Appointments</h1>
      <p>View your upcoming and past clinic visits.</p>

      <div className="appointments-grid">
        {appointments.map((appt) => (
          <AppointmentCard
            key={appt.appointmentNo}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorName}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}

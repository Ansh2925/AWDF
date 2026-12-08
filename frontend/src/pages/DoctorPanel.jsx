const STATUS_WORKFLOW = [
  { step: 1, from: 'booked', to: 'checked-in', description: 'Patient arrives at reception or joins waiting room.' },
  { step: 2, from: 'checked-in', to: 'in-consultation', description: 'Doctor begins the consultation.' },
  { step: 3, from: 'in-consultation', to: 'completed', description: 'Visit finished and notes recorded.' },
];

export default function DoctorPanel() {
  return (
    <section className="card">
      <h1>Doctor Consultation Panel</h1>
      <p>
        Manage daily patient consultations, update visit statuses, and control
        your availability status for incoming bookings.
      </p>

      <div className="alert alert-success" role="status">
        Placeholder for live status update controls (PATCH /api/v1/appointments/:id/status and PATCH /api/v1/doctors/:id).
      </div>

      <h2>Allowed Visit Status Transitions</h2>
      <div className="appointments-grid">
        {STATUS_WORKFLOW.map((item) => (
          <article key={item.step} className="appointment-card">
            <div className="appointment-header">
              <span className="appointment-no">Step {item.step}</span>
              <span className="video-tag">
                {item.from} → {item.to}
              </span>
            </div>
            <p style={{ margin: 0 }}>{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

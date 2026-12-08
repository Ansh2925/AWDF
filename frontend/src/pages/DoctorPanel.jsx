export default function DoctorPanel() {
  return (
    <section className="card">
      <h1>Doctor Consultation Panel</h1>
      <p>
        Manage patient queue status transitions (booked → checked-in →
        in-consultation → completed) and toggle your availability.
      </p>
      <div className="alert alert-success">
        Status update controls placeholder — ready for doctor workflow actions.
      </div>
    </section>
  );
}

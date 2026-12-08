const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1e40af', borderColor: '#93c5fd' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#115e59', borderColor: '#5eead4' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#9a3412', borderColor: '#fdba74' },
  completed: { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#86efac' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563', borderColor: '#d1d5db' },
};

function formatDateDDMMYYYY(dateInput) {
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateInput);
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <div>
          <span className="detail-label">Doctor</span>
          <strong>{doctorName}</strong>
        </div>
        <div>
          <span className="detail-label">Date</span>
          <span>{formatDateDDMMYYYY(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span>{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span>{visitType}</span>
        </div>
        <div>
          <span className="detail-label">Fee</span>
          <span>₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

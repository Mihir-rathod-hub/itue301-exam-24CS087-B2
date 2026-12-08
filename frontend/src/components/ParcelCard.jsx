const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { background: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce' },
  delivered: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f3f4f6', color: '#4b5563' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-tracking">{trackingId}</span>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className="status-pill" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-detail">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Service</span>
          <span className="detail-value">{serviceType}</span>
        </div>
        <div className="parcel-detail">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

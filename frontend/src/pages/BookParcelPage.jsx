import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchHubs() {
      try {
        setHubsLoading(true);
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        if (!cancelled) {
          const operationalHubs = (data.hubs || []).filter(
            (h) => h.isOperational !== false
          );
          setHubs(operationalHubs);
          if (operationalHubs.length > 0) {
            setOriginHubId(operationalHubs[0]._id);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load hubs');
        }
      } finally {
        if (!cancelled) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      cancelled = true;
    };
  }, []);

  const numericWeight = Number(weightKg) || 0;
  const weightCharge = Math.round(20 * numericWeight);
  const estimatedCharge = Math.round(
    (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel?.trackingId || '');
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a shipment from any operational SwiftParcel hub.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedTrackingId && (
        <div className="alert alert-success">
          <div>
            <strong>Parcel booked successfully!</strong> Tracking ID:{' '}
            <span className="tracking-highlight">{bookedTrackingId}</span>
          </div>
          <Link to="/my-parcels" className="btn btn-outline btn-sm">
            View in My Parcels
          </Link>
        </div>
      )}

      <div className="booking-grid">
        <div className="card">
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="originHubId">Origin Hub</label>
              <select
                id="originHubId"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading hubs…</option>
                ) : hubs.length === 0 ? (
                  <option value="">No operational hubs available</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city}
                      {hub.pincode ? ` (${hub.pincode})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || hubsLoading || hubs.length === 0}
            >
              {submitting ? 'Booking Parcel…' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <aside className="fare-card" aria-label="Fare Breakdown">
          <h2 className="fare-title">Fare Breakdown</h2>
          <p className="fare-subtitle">Live pricing calculated from weight &amp; service tier.</p>

          <div className="fare-rows">
            <div className="fare-row">
              <span>Base Rate</span>
              <strong>₹50</strong>
            </div>
            <div className="fare-row">
              <span>Weight Charge (₹20 × {numericWeight} kg)</span>
              <strong>₹{weightCharge}</strong>
            </div>
            <div className="fare-row">
              <span>Express Multiplier</span>
              <strong>{serviceType === 'express' ? '1.5×' : '1.0×'}</strong>
            </div>
          </div>

          <div className="charge-preview">
            <span>Estimated charge: ₹{estimatedCharge}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}

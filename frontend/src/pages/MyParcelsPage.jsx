import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

const ACTIVE_STATUSES = new Set(['booked', 'in-transit', 'out-for-delivery']);

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function fetchMyParcels() {
      try {
        setLoading(true);
        setError(false);

        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (!cancelled) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      cancelled = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setCancelError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel');
      }

      const updatedParcel = data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updatedParcel._id ? updatedParcel : p))
      );
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel parcel');
    }
  };

  const totalCount = parcels.length;
  const activeCount = parcels.filter((p) => ACTIVE_STATUSES.has(p.status)).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track and manage all your booked shipments.</p>
        </div>

        <div className="filter-control">
          <label htmlFor="statusFilter">Filter by status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && !error && (
        <div className="stats-strip" aria-label="Shipment summary">
          <div className="stat-card">
            <span className="stat-label">Total Shipments</span>
            <span className="stat-value">{totalCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active</span>
            <span className="stat-value">{activeCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Delivered</span>
            <span className="stat-value">{deliveredCount}</span>
          </div>
        </div>
      )}

      {cancelError && <div className="alert alert-error">{cancelError}</div>}

      {loading && (
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your parcels…</p>
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error">
          Unable to load your parcels. Please try again.
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-box">
          <p>
            No parcels found
            {statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.
          </p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

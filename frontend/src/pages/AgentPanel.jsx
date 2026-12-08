import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_COLORS = {
  booked: { background: '#dbeafe', color: '#1d4ed8' },
  'in-transit': { background: '#ffedd5', color: '#c2410c' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce' },
  delivered: { background: '#dcfce7', color: '#15803d' },
  cancelled: { background: '#f3f4f6', color: '#4b5563' },
};

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingParcelId, setUpdatingParcelId] = useState('');
  const [updatingHubId, setUpdatingHubId] = useState('');

  useEffect(() => {
    if (role !== 'agent' || !token) return;

    let cancelled = false;

    async function loadAgentData() {
      try {
        setLoading(true);
        setError('');

        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load parcels');
        }
        if (!hubsRes.ok) {
          throw new Error(hubsData.message || 'Failed to load hubs');
        }

        if (!cancelled) {
          setParcels(parcelsData.parcels || []);
          setHubs(hubsData.hubs || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load agent dashboard data');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAgentData();
    return () => {
      cancelled = true;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleAdvanceStatus = async (parcel) => {
    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1 || currentIndex + 1 >= FLOW.length) return;

    const nextStatus = FLOW[currentIndex + 1];
    setError('');
    setUpdatingParcelId(parcel._id);

    try {
      const res = await fetch(`${API_URL}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setParcels((prev) =>
        prev.map((p) =>
          p._id === parcel._id
            ? {
                ...p,
                ...data.parcel,
                originHubId: p.originHubId,
                customerId: p.customerId,
              }
            : p
        )
      );
    } catch (err) {
      setError(err.message || 'Unable to advance parcel status');
    } finally {
      setUpdatingParcelId('');
    }
  };

  const handleToggleHub = async (hubId) => {
    setError('');
    setUpdatingHubId(hubId);

    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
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
        throw new Error(data.message || 'Failed to toggle hub status');
      }

      setHubs((prev) =>
        prev.map((h) => (h._id === hubId ? data.hub : h))
      );
    } catch (err) {
      setError(err.message || 'Unable to update hub status');
    } finally {
      setUpdatingHubId('');
    }
  };

  return (
    <section className="page-container agent-stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">SwiftParcel Agent Panel</h1>
          <p className="page-subtitle">
            Manage live parcel dispatches and hub operational availability.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="state-box">
          <div className="spinner" aria-hidden="true" />
          <p>Loading dispatch queue and hubs…</p>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="section-header">
              <h2>Parcels Dispatch Table</h2>
              <span className="section-count">{parcels.length} total</span>
            </div>

            {parcels.length === 0 ? (
              <p className="empty-note">No parcels booked yet.</p>
            ) : (
              <div className="table-scroll">
                <table className="agent-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Customer</th>
                      <th>Route</th>
                      <th>Weight / Service</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parcels.map((parcel) => {
                      const isTerminal =
                        parcel.status === 'delivered' ||
                        parcel.status === 'cancelled';
                      const badgeStyle =
                        STATUS_COLORS[parcel.status] || STATUS_COLORS.cancelled;

                      return (
                        <tr key={parcel._id}>
                          <td className="parcel-tracking">{parcel.trackingId}</td>
                          <td>{parcel.customerId?.name || 'Customer'}</td>
                          <td>
                            {parcel.originHubId?.name || 'Hub'} →{' '}
                            {parcel.destinationCity}
                          </td>
                          <td className="capitalize">
                            {parcel.weightKg} kg · {parcel.serviceType}
                          </td>
                          <td>
                            <span className="status-pill" style={badgeStyle}>
                              {parcel.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={
                                isTerminal || updatingParcelId === parcel._id
                              }
                              onClick={() => handleAdvanceStatus(parcel)}
                            >
                              {updatingParcelId === parcel._id
                                ? 'Updating…'
                                : 'Advance Status'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <div className="section-header">
              <h2>Hubs Operational Control</h2>
              <span className="section-count">{hubs.length} hubs</span>
            </div>

            <div className="hubs-grid">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-item">
                  <div>
                    <div className="hub-name">{hub.name}</div>
                    <div className="hub-meta">
                      {hub.city}
                      {hub.pincode ? ` · ${hub.pincode}` : ''}
                    </div>
                  </div>

                  <div className="hub-actions">
                    <span
                      className={`status-pill ${
                        hub.isOperational ? 'hub-online' : 'hub-offline'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Offline'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={updatingHubId === hub._id}
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      {updatingHubId === hub._id
                        ? 'Toggling…'
                        : 'Toggle Status'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

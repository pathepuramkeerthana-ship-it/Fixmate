import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { useAuth } from "../../context/AuthContext";

function statusClass(status) {
  return `status-badge status-${status.toLowerCase().replace(" ", "-")}`;
}

function ProviderDashboard() {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    async function loadJobs() {
      try {
        const response = await fetch(`${API_URL}/bookings/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Could not load job requests.");
          return;
        }

        setBookings(data);
      } catch {
        setError("Could not reach the server.");
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, [token]);

  async function updateStatus(bookingId, newStatus) {
    setError("");
    setActionMessage("");

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update status.");
        return;
      }

      setActionMessage(`Booking updated to "${newStatus}".`);
      setBookings((prev) =>
        prev.map((item) => (item._id === bookingId ? data : item))
      );
    } catch {
      setError("Could not reach the server.");
    }
  }

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const activeCount = bookings.filter((b) =>
    ["Accepted", "In Progress"].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  return (
    <main className="section">
      <div className="container dashboard-stack">
        <div className="dashboard-header">
          <div>
            <span className="role-badge">Service Provider</span>
            <h1>Hello, {user.name}!</h1>
            <p className="auth-subtitle">
              Skills: {user.skills || "General Home Services"}
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Pending Requests</span>
            <span className="stat-value">{pendingCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Jobs</span>
            <span className="stat-value">{activeCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed Jobs</span>
            <span className="stat-value">{completedCount}</span>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}
        {actionMessage && <div className="info-banner">{actionMessage}</div>}

        <section className="dashboard-card">
          <h2>Customer Requests</h2>

          {loading ? (
            <div className="empty-state">Loading your job requests...</div>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              No booking requests assigned to you yet.
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map((booking) => (
                <div key={booking._id} className="booking-item">
                  <div className="booking-item-top">
                    <div className="booking-service-title">
                      <span className="booking-emoji">
                        {booking.service?.icon || "🔧"}
                      </span>
                      <div>
                        <h3>{booking.service?.title || "Service"}</h3>
                        <p className="muted-note">
                          Customer:{" "}
                          <strong>{booking.customer?.name || "Customer"}</strong>{" "}
                          ({booking.customer?.email})
                        </p>
                      </div>
                    </div>
                    <span className={statusClass(booking.status)}>
                      {booking.status}
                    </span>
                  </div>

                  <p className="booking-problem">{booking.problem}</p>

                  <div className="booking-meta-row">
                    <span>📍 {booking.address}</span>
                    <span>📅 {booking.date}</span>
                    <span>⏰ {booking.time}</span>
                  </div>

                  <div className="booking-actions">
                    {booking.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => updateStatus(booking._id, "Accepted")}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => updateStatus(booking._id, "Rejected")}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {booking.status === "Accepted" && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => updateStatus(booking._id, "In Progress")}
                      >
                        Start Work (In Progress)
                      </button>
                    )}

                    {booking.status === "In Progress" && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => updateStatus(booking._id, "Completed")}
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProviderDashboard;

import { useEffect, useState } from "react";
import { API_URL } from "../../api";
import { useAuth } from "../../context/AuthContext";

function statusClass(status) {
  return `status-badge status-${status.toLowerCase().replace(" ", "-")}`;
}

const emptyServiceForm = { icon: "🔧", title: "", description: "", price: "" };

function AdminDashboard() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState({
    customers: 0,
    providers: 0,
    services: 0,
    bookings: 0,
    pendingBookings: 0,
  });
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [editingServiceId, setEditingServiceId] = useState(null);

  async function loadOverview() {
    try {
      const [overviewRes, reviewsRes] = await Promise.all([
        fetch(`${API_URL}/admin/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/reviews`),
      ]);
      const data = await overviewRes.json();
      const reviewsData = await reviewsRes.json();

      if (!overviewRes.ok) {
        setError(data.message || "Could not load admin dashboard.");
        return;
      }

      setStats(data.stats);
      setUsers(data.users);
      setServices(data.services);
      setBookings(data.bookings);
      if (Array.isArray(reviewsData)) {
        setReviews(reviewsData);
      }
    } catch {
      setError("Could not reach the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, [token]);

  async function handleSaveService(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const url = editingServiceId
      ? `${API_URL}/services/${editingServiceId}`
      : `${API_URL}/services`;
    const method = editingServiceId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...serviceForm,
          price: Number(serviceForm.price),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not save service.");
        return;
      }

      setMessage(editingServiceId ? "Service updated!" : "Service added!");
      setServiceForm(emptyServiceForm);
      setEditingServiceId(null);
      loadOverview();
    } catch {
      setError("Could not reach the server.");
    }
  }

  async function handleDeleteService(id) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/services/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not delete service.");
        return;
      }

      setMessage("Service deleted.");
      loadOverview();
    } catch {
      setError("Could not reach the server.");
    }
  }

  function startEditService(service) {
    setEditingServiceId(service._id);
    setServiceForm({
      icon: service.icon,
      title: service.title,
      description: service.description,
      price: String(service.price),
    });
    setActiveTab("services");
  }

  async function handleToggleAvailability(providerId) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/admin/providers/${providerId}/availability`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update provider.");
        return;
      }

      setMessage(
        `${data.name} is now ${data.isAvailable ? "Available" : "Unavailable"}.`
      );
      loadOverview();
    } catch {
      setError("Could not reach the server.");
    }
  }

  async function handleBookingStatus(bookingId, status) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update booking.");
        return;
      }

      setMessage(`Booking status changed to ${status}.`);
      loadOverview();
    } catch {
      setError("Could not reach the server.");
    }
  }

  async function handleDeleteReview(reviewId) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not delete review.");
        return;
      }

      setMessage("Review deleted.");
      loadOverview();
    } catch {
      setError("Could not reach the server.");
    }
  }

  return (
    <main className="section">
      <div className="container dashboard-stack">
        <div className="dashboard-header">
          <div>
            <span className="role-badge">Admin</span>
            <h1>Welcome, {user.name}</h1>
            <p className="auth-subtitle">
              Manage services, users, providers, and bookings across FixMate.
            </p>
          </div>
        </div>

        <div className="stats-grid stats-grid-4">
          <div className="stat-card">
            <span className="stat-label">Customers</span>
            <span className="stat-value">{stats.customers}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Providers</span>
            <span className="stat-value">{stats.providers}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Services</span>
            <span className="stat-value">{stats.services}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Bookings ({stats.pendingBookings} Pending)</span>
            <span className="stat-value">{stats.bookings}</span>
          </div>
        </div>

        <div className="tab-bar">
          {["overview", "services", "users", "bookings", "reviews"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? "tab-btn active" : "tab-btn"}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {error && <div className="error-banner">{error}</div>}
        {message && <div className="info-banner">{message}</div>}

        {loading ? (
          <div className="empty-state">Loading admin data...</div>
        ) : (
          <>
            {activeTab === "overview" && (
              <section className="dashboard-card">
                <h2>Recent Bookings</h2>
                {bookings.length === 0 ? (
                  <p className="muted-note">No bookings yet.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Customer</th>
                          <th>Provider</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(0, 5).map((booking) => (
                          <tr key={booking._id}>
                            <td>{booking.service?.title || "Service"}</td>
                            <td>{booking.customer?.name || "Customer"}</td>
                            <td>{booking.provider?.name || "Unassigned"}</td>
                            <td>{booking.date}</td>
                            <td>
                              <span className={statusClass(booking.status)}>
                                {booking.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {activeTab === "services" && (
              <div className="dashboard-stack">
                <section className="dashboard-card">
                  <h2>{editingServiceId ? "Edit Service" : "Add New Service"}</h2>
                  <form onSubmit={handleSaveService} className="service-admin-form">
                    <input
                      type="text"
                      placeholder="Emoji"
                      value={serviceForm.icon}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, icon: e.target.value })
                      }
                      required
                    />
                    <input
                      type="text"
                      placeholder="Service title"
                      value={serviceForm.title}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, title: e.target.value })
                      }
                      required
                    />
                    <input
                      type="number"
                      placeholder="Price (₹)"
                      min="0"
                      value={serviceForm.price}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, price: e.target.value })
                      }
                      required
                    />
                    <input
                      type="text"
                      placeholder="Short description"
                      className="span-full"
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm({
                          ...serviceForm,
                          description: e.target.value,
                        })
                      }
                      required
                    />
                    <div className="booking-actions span-full">
                      <button type="submit" className="btn btn-primary btn-sm">
                        {editingServiceId ? "Save Changes" : "Add Service"}
                      </button>
                      {editingServiceId && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            setEditingServiceId(null);
                            setServiceForm(emptyServiceForm);
                          }}
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>
                </section>

                <section className="dashboard-card">
                  <h2>All Services ({services.length})</h2>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Icon</th>
                          <th>Title</th>
                          <th>Price</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map((service) => (
                          <tr key={service._id}>
                            <td>{service.icon}</td>
                            <td>
                              <strong>{service.title}</strong>
                              <div className="muted-note">{service.description}</div>
                            </td>
                            <td>₹{service.price}</td>
                            <td>
                              <div className="booking-actions">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => startEditService(service)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDeleteService(service._id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </div>
            )}

            {activeTab === "users" && (
              <section className="dashboard-card">
                <h2>Users &amp; Providers ({users.length})</h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Details</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((item) => (
                        <tr key={item._id}>
                          <td><strong>{item.name}</strong></td>
                          <td>{item.email}</td>
                          <td>
                            <span className="role-badge">{item.role}</span>
                          </td>
                          <td>
                            {item.role === "provider"
                              ? `${item.skills || "No skills"} • ${
                                  item.isAvailable ? "Available" : "Unavailable"
                                }`
                              : "—"}
                          </td>
                          <td>
                            {item.role === "provider" ? (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => handleToggleAvailability(item._id)}
                              >
                                {item.isAvailable ? "Set Unavailable" : "Set Available"}
                              </button>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activeTab === "bookings" && (
              <section className="dashboard-card">
                <h2>All Bookings ({bookings.length})</h2>
                {bookings.length === 0 ? (
                  <p className="muted-note">No bookings yet.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Service</th>
                          <th>Customer</th>
                          <th>Provider</th>
                          <th>Date &amp; Time</th>
                          <th>Status</th>
                          <th>Update</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((booking) => (
                          <tr key={booking._id}>
                            <td>{booking.service?.title || "Service"}</td>
                            <td>{booking.customer?.name || "Customer"}</td>
                            <td>{booking.provider?.name || "Unassigned"}</td>
                            <td>
                              {booking.date} {booking.time}
                            </td>
                            <td>
                              <span className={statusClass(booking.status)}>
                                {booking.status}
                              </span>
                            </td>
                            <td>
                              <select
                                className="status-select"
                                value={booking.status}
                                onChange={(e) =>
                                  handleBookingStatus(booking._id, e.target.value)
                                }
                              >
                                <option value="Pending" disabled>
                                  Pending
                                </option>
                                <option value="Accepted">Accepted</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Rejected">Rejected</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {activeTab === "reviews" && (
              <section className="dashboard-card">
                <h2>Customer Reviews ({reviews.length})</h2>
                {reviews.length === 0 ? (
                  <p className="muted-note">No reviews submitted yet.</p>
                ) : (
                  <div className="bookings-list">
                    {reviews.map((review) => (
                      <div key={review._id} className="booking-item">
                        <div className="booking-item-top">
                          <div>
                            <strong>{review.service?.title || "Service"}</strong>
                            <p className="muted-note">
                              By {review.customer?.name || "Customer"} • Provider:{" "}
                              {review.provider?.name || "Unassigned"}
                            </p>
                          </div>
                          <span className="star-display">
                            {"★".repeat(review.rating)}
                            {"☆".repeat(5 - review.rating)}
                          </span>
                        </div>
                        <p className="booking-problem">{review.comment}</p>
                        <div className="booking-actions">
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteReview(review._id)}
                          >
                            Delete Review
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default AdminDashboard;

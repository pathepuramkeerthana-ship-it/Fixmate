import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../api";
import { useAuth } from "../context/AuthContext";

function BookService() {
  const { serviceId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [problem, setProblem] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    async function loadBookingData() {
      try {
        const [serviceRes, providersRes] = await Promise.all([
          fetch(`${API_URL}/services/${serviceId}`),
          fetch(`${API_URL}/providers`),
        ]);

        const serviceData = await serviceRes.json();
        const providersData = await providersRes.json();

        if (!serviceRes.ok) {
          setError(serviceData.message || "Service not found.");
          return;
        }

        setService(serviceData);
        if (Array.isArray(providersData)) {
          setProviders(providersData);
          if (providersData.length > 0) {
            const match = providersData.find((item) =>
              item.skills.toLowerCase().includes(serviceData.title.split(" ")[0].toLowerCase())
            );
            setSelectedProvider(match ? match._id : providersData[0]._id);
          }
        }
      } catch {
        setError("Could not load service details.");
      } finally {
        setLoading(false);
      }
    }

    loadBookingData();
  }, [serviceId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceId,
          providerId: selectedProvider || null,
          problem,
          address,
          date,
          time,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not create booking.");
        return;
      }

      setSuccess("Booking submitted! Status: Pending.");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="section">
        <div className="container">
          <div className="empty-state">Loading booking form...</div>
        </div>
      </main>
    );
  }

  if (!service) {
    return (
      <main className="section">
        <div className="container">
          <div className="error-banner">{error || "Service not found."}</div>
          <Link to="/" className="btn btn-outline">
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="section">
      <div className="container booking-layout">
        <section className="booking-summary-card">
          <div className="service-icon">{service.icon}</div>
          <h1>Book {service.title}</h1>
          <p className="auth-subtitle">{service.description}</p>
          <div className="detail-box">
            <span className="detail-label">Starting Price</span>
            <span className="detail-value price">From ₹{service.price}</span>
          </div>
          <Link to="/" className="btn btn-outline btn-sm">
            ← Choose another service
          </Link>
        </section>

        <section className="booking-form-card">
          <h2>Booking Details</h2>

          {user.role !== "customer" ? (
            <div className="info-banner">
              Only <strong>customer</strong> accounts can book a service. You are
              logged in as a <strong>{user.role}</strong>.
            </div>
          ) : (
            <>
              {error && <div className="error-banner">{error}</div>}
              {success && <div className="info-banner">{success}</div>}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label>Select a Service Provider</label>
                  {providers.length === 0 ? (
                    <p className="muted-note">
                      No providers registered yet — your booking will be saved as Pending.
                    </p>
                  ) : (
                    <div className="provider-list">
                      {providers.map((provider) => (
                        <button
                          key={provider._id}
                          type="button"
                          className={
                            selectedProvider === provider._id
                              ? "provider-option active"
                              : "provider-option"
                          }
                          onClick={() => setSelectedProvider(provider._id)}
                        >
                          <div>
                            <div className="provider-name">
                              {provider.name} {provider.isAvailable ? "🟢" : "🔴"}
                              <span className="rating-pill">
                                {provider.averageRating
                                  ? `★ ${provider.averageRating} (${provider.reviewCount})`
                                  : "New"}
                              </span>
                            </div>
                            <div className="provider-meta">
                              {provider.skills || "General Home Services"}
                            </div>
                          </div>
                          <span className="provider-price">
                            {provider.pricePerVisit
                              ? `₹${provider.pricePerVisit}`
                              : `₹${service.price}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="booking-problem">Describe the Problem</label>
                  <textarea
                    id="booking-problem"
                    rows={3}
                    placeholder="e.g., Kitchen water tap is leaking continuously."
                    value={problem}
                    onChange={(event) => setProblem(event.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="booking-address">Home Address</label>
                  <input
                    id="booking-address"
                    type="text"
                    placeholder="House no., street, city"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="booking-date">Preferred Date</label>
                    <input
                      id="booking-date"
                      type="date"
                      min={today}
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="booking-time">Preferred Time</label>
                    <input
                      id="booking-time"
                      type="time"
                      value={time}
                      onChange={(event) => setTime(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={submitting}
                >
                  {submitting ? "Submitting booking..." : "Confirm Booking"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default BookService;

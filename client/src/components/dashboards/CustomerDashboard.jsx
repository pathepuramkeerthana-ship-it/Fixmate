import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../../api";
import { useAuth } from "../../context/AuthContext";

function statusClass(status) {
  return `status-badge status-${status.toLowerCase().replace(" ", "-")}`;
}

const statusFilters = [
  "All",
  "Pending",
  "Accepted",
  "In Progress",
  "Completed",
  "Rejected",
  "Cancelled",
];

function CustomerDashboard() {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [reviewsByBooking, setReviewsByBooking] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const [reviewingId, setReviewingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [bookingsRes, reviewsRes] = await Promise.all([
          fetch(`${API_URL}/bookings/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/reviews/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const bookingsData = await bookingsRes.json();
        const reviewsData = await reviewsRes.json();

        if (!bookingsRes.ok) {
          setError(bookingsData.message || "Could not load bookings.");
          return;
        }

        setBookings(bookingsData);

        if (Array.isArray(reviewsData)) {
          const map = {};
          for (const review of reviewsData) {
            map[review.booking] = review;
          }
          setReviewsByBooking(map);
        }
      } catch {
        setError("Could not reach the server.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, [token]);

  async function handleCancel(bookingId) {
    setError("");
    setActionMessage("");

    try {
      const response = await fetch(`${API_URL}/bookings/${bookingId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not cancel booking.");
        return;
      }

      setActionMessage("Booking cancelled.");
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId ? { ...item, status: "Cancelled" } : item
        )
      );
    } catch {
      setError("Could not reach the server.");
    }
  }

  async function handleSubmitReview(event, bookingId) {
    event.preventDefault();
    setError("");
    setActionMessage("");
    setSubmittingReview(true);

    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookingId, rating, comment }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not submit review.");
        return;
      }

      setReviewsByBooking((prev) => ({ ...prev, [bookingId]: data }));
      setReviewingId(null);
      setRating(5);
      setComment("");
      setActionMessage("Thank you! Your review has been saved.");
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSubmittingReview(false);
    }
  }

  const activeCount = bookings.filter((b) =>
    ["Pending", "Accepted", "In Progress"].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === "Completed").length;

  const filteredBookings =
    statusFilter === "All"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  return (
    <main className="section">
      <div className="container dashboard-stack">
        <div className="dashboard-header">
          <div>
            <span className="role-badge">Customer</span>
            <h1>Hello, {user.name}!</h1>
            <p className="auth-subtitle">
              Track and manage your home service bookings.
            </p>
          </div>
          <Link to="/" className="btn btn-primary">
            + Book a Service
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-value">{bookings.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Bookings</span>
            <span className="stat-value">{activeCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{completedCount}</span>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}
        {actionMessage && <div className="info-banner">{actionMessage}</div>}

        <section className="dashboard-card">
          <div className="dashboard-header">
            <h2>My Bookings</h2>
            <div className="filter-bar">
              {statusFilters.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    statusFilter === item ? "filter-pill active" : "filter-pill"
                  }
                  onClick={() => setStatusFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading your bookings...</div>
          ) : filteredBookings.length === 0 ? (
            <div className="empty-state">
              <p>
                {statusFilter === "All"
                  ? "You have not booked any service yet."
                  : `No "${statusFilter}" bookings found.`}
              </p>
              {statusFilter === "All" ? (
                <Link to="/" className="btn btn-primary btn-sm">
                  Browse Services
                </Link>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setStatusFilter("All")}
                >
                  Show All
                </button>
              )}
            </div>
          ) : (
            <div className="bookings-list">
              {filteredBookings.map((booking) => {
                const existingReview = reviewsByBooking[booking._id];
                const isReviewOpen = reviewingId === booking._id;

                return (
                  <div key={booking._id} className="booking-item">
                    <div className="booking-item-top">
                      <div className="booking-service-title">
                        <span className="booking-emoji">
                          {booking.service?.icon || "🔧"}
                        </span>
                        <div>
                          <h3>{booking.service?.title || "Service"}</h3>
                          <p className="muted-note">
                            Provider:{" "}
                            <strong>
                              {booking.provider?.name || "Unassigned"}
                            </strong>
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
                      <span>₹{booking.service?.price ?? 0}+</span>
                    </div>

                    {booking.status === "Pending" && (
                      <div className="booking-actions">
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(booking._id)}
                        >
                          Cancel Booking
                        </button>
                      </div>
                    )}

                    {booking.status === "Completed" && existingReview && (
                      <div className="submitted-review">
                        <span className="star-display">
                          {"★".repeat(existingReview.rating)}
                          {"☆".repeat(5 - existingReview.rating)}
                        </span>
                        <span>{existingReview.comment}</span>
                      </div>
                    )}

                    {booking.status === "Completed" && !existingReview && (
                      <div>
                        {!isReviewOpen ? (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setReviewingId(booking._id);
                              setRating(5);
                              setComment("");
                            }}
                          >
                            ★ Leave a Review
                          </button>
                        ) : (
                          <form
                            className="review-form"
                            onSubmit={(e) => handleSubmitReview(e, booking._id)}
                          >
                            <div className="star-picker">
                              <span>Rating:</span>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  className={
                                    star <= rating
                                      ? "star-btn active"
                                      : "star-btn"
                                  }
                                  onClick={() => setRating(star)}
                                  aria-label={`Rate ${star} stars`}
                                >
                                  ★
                                </button>
                              ))}
                            </div>
                            <textarea
                              rows={2}
                              placeholder="How was the service?"
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              required
                            />
                            <div className="booking-actions">
                              <button
                                type="submit"
                                className="btn btn-primary btn-sm"
                                disabled={submittingReview}
                              >
                                {submittingReview ? "Saving..." : "Submit Review"}
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => setReviewingId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default CustomerDashboard;

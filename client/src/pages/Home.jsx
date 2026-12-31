import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ServiceCard from "../components/ServiceCard";
import { API_URL } from "../api";

function Home() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    async function loadServices() {
      try {
        const response = await fetch(`${API_URL}/services`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Could not load services.");
          return;
        }

        setServices(data);
      } catch {
        setError("Could not connect to the backend server.");
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  const filteredServices = services.filter((service) => {
    const query = searchText.toLowerCase();
    return (
      service.title.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query)
    );
  });

  return (
    <main>
      <section className="hero">
        <div className="container hero-inner">
          <span className="hero-pill">On-Demand Home Services</span>
          <h1>Home repairs made simple, fast, and reliable.</h1>
          <p className="hero-subtitle">
            Find trusted electricians, plumbers, AC technicians, cleaners, and
            carpenters near you. Book in minutes and track every step.
          </p>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search services (e.g., plumbing, fan, AC, cleaning)..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />
            {searchText && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => setSearchText("")}
              >
                Clear
              </button>
            )}
          </div>

          <div className="hero-actions">
            <a href="#services" className="btn btn-primary">
              Browse Services
            </a>
            <Link to="/register" className="btn btn-outline">
              Become a Provider
            </Link>
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <div className="container">
          <div className="section-header">
            <h2>Our Services</h2>
            <p>Choose a category to get started with a verified technician.</p>
          </div>

          {loading ? (
            <div className="empty-state">Loading services from MongoDB...</div>
          ) : error ? (
            <div className="error-banner">{error}</div>
          ) : filteredServices.length > 0 ? (
            <div className="services-grid">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service._id}
                  id={service._id}
                  icon={service.icon}
                  title={service.title}
                  description={service.description}
                  price={service.price}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No services match &ldquo;{searchText}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSearchText("")}
              >
                Show all services
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="how-it-works" className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>How FixMate Works</h2>
            <p>Four simple steps from problem to solved.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">1</span>
              <h3>Pick a Service</h3>
              <p>Browse categories like plumbing, electrical, or cleaning.</p>
            </div>
            <div className="step-card">
              <span className="step-number">2</span>
              <h3>Book a Provider</h3>
              <p>Enter your address, problem details, and preferred time.</p>
            </div>
            <div className="step-card">
              <span className="step-number">3</span>
              <h3>Track Status</h3>
              <p>Follow updates: Pending → Accepted → In Progress → Completed.</p>
            </div>
            <div className="step-card">
              <span className="step-number">4</span>
              <h3>Rate &amp; Review</h3>
              <p>Share feedback after the job is done to help others.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="section">
        <div className="container about-grid">
          <div className="about-card">
            <h2>About FixMate</h2>
            <p>
              FixMate connects homeowners with skilled local service providers
              through one clean platform. Customers get transparent pricing and
              live booking status, providers get steady job requests, and admins
              keep the platform running smoothly.
            </p>
          </div>
          <div className="about-card contact-card">
            <h3>Need Help?</h3>
            <p>Email: support@fixmate.local</p>
            <p>Hours: Mon – Sun, 8:00 AM – 8:00 PM</p>
            <p>Location: Hyderabad, India</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;

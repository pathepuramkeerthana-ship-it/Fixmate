import { Link } from "react-router-dom";

function ServiceCard({ id, icon, title, description, price }) {
  return (
    <div className="service-card">
      <div className="service-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="service-footer">
        <span className="price">From ₹{price}</span>
        <Link to={`/book/${id}`} className="btn btn-primary btn-sm">
          Book Now
        </Link>
      </div>
    </div>
  );
}

export default ServiceCard;

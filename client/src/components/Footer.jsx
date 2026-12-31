import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-brand">FixMate</div>
          <p className="footer-text">
            Trusted home service professionals at your doorstep.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <a href="/#services">Services</a>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <p className="footer-copy">© 2026 FixMate. Built with the MERN stack.</p>
      </div>
    </footer>
  );
}

export default Footer;

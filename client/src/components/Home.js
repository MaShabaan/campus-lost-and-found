
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      <nav className="home-navbar">
        <Link to="/" className="home-logo">
          Campus <span>Lost & Found</span>
        </Link>

        <div className="home-nav-links">
          <Link to="/items">Items List</Link>

          <Link to="/create-item">Create Item</Link>

          <Link to="/login">Login</Link>

          <Link to="/register" className="nav-register">
            Register
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="hero-label">CAMPUS COMMUNITY</span>

            <h1>
              Lost Something?
              <br />
              <span>Let's Find It Together.</span>
            </h1>

            <p>
              A simple and safe place for students to report lost items
              and help return found belongings to their owners.
              Together, we can make campus life easier.
            </p>

            <div className="hero-buttons">
              <Link to="/items" className="hero-btn primary-btn">
                Browse Items
              </Link>

              <Link to="/create-item" className="hero-btn secondary-btn">
                Report an Item
              </Link>
            </div>

            <div className="hero-note">
              <span>✓</span>
              Helping students reconnect with their belongings
            </div>
          </div>

          <div className="hero-icon">
            <div className="hero-icon-circle">
              <span>🔎</span>
            </div>

            <div className="floating-card">
              <span>✓</span>
              Helping students every day
            </div>

            <div className="hero-small-card">
              <span>🤝</span>
              A stronger campus community
            </div>
          </div>
        </section>

        <section className="features-section">
          <span className="features-label">SIMPLE & EASY</span>
          <h2>How It Works</h2>

          <p className="features-subtitle">
            Three simple steps to reconnect with your belongings.
          </p>

          <div className="features-grid">

            <div className="feature-card">
              <div className="feature-icon">📢</div>
              <span className="feature-number">01</span>

              <h3>Report an Item</h3>

              <p>
                Register and share information about an item you lost
                or found on campus.
              </p>

              <Link to="/create-item" className="feature-link">
                Create Item →
              </Link>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <span className="feature-number">02</span>

              <h3>Search Items</h3>

              <p>
                Browse reported items and use filters to find what
                you are looking for.
              </p>

              <Link to="/items" className="feature-link">
                Browse Items →
              </Link>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🤝</div>
              <span className="feature-number">03</span>

              <h3>Reconnect</h3>

              <p>
                Help return belongings to their rightful owners
                and support your campus community.
              </p>
            </div>

          </div>
        </section>

        <section className="home-cta">
          <h2>Ready to Find What You've Lost?</h2>

          <p>
            Join the campus community and start searching today.
          </p>

          <Link to="/register" className="hero-btn primary-btn">
            Join Our Community
          </Link>
        </section>
      </main>

      <footer className="home-footer">
        <h3>Campus Lost & Found</h3>

        <p>
          Making campus life easier, one found item at a time.
        </p>

        <span>© 2026 Campus Lost & Found</span>
      </footer>

    </div>
  );
}

export default Home;

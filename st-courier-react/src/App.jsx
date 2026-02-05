import { useEffect, useState } from "react";
import "./App.css";

const phoneDisplay = "84898 58584";
const phoneLink = "+918489858584";
const whatsappLink =
  "https://wa.me/918489858584?text=Hello%20ST%20Courier%2C%20I%20need%20a%20doorstep%20pickup%20in%20Dindigul.";
const addressText =
  "8, Spencer Compound, Thiruvallur Salai, Near Bus Stand, Dindigul – 624003";
const mapSrc =
  "https://www.google.com/maps?q=8%2C+Spencer+Compound%2C+Thiruvallur+Salai%2C+Dindigul+624003&output=embed";

function App() {
  const [lang, setLang] = useState("both");
  const [formNote, setFormNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminItems, setAdminItems] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000";

  useEffect(() => {
    const saved = localStorage.getItem("st_lang");
    if (saved) {
      setLang(saved);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("lang-en", "lang-ta", "lang-both");
    root.classList.add(`lang-${lang}`);
    root.lang = lang === "ta" ? "ta" : "en";
    localStorage.setItem("st_lang", lang);
  }, [lang]);

  const normalizePhone = (value) => String(value || "").replace(/[^\d+]/g, "");
  const isValidPhone = (value) => /^\+?\d{10,15}$/.test(normalizePhone(value));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      message: formData.get("message")
    };

    if (!payload.name || !payload.phone || !payload.address) {
      setFormNote("Please fill in name, phone, and pickup address.");
      return;
    }

    if (!isValidPhone(payload.phone)) {
      setFormNote("Please enter a valid phone number.");
      return;
    }

    setIsSubmitting(true);
    setFormNote("");

    try {
      const response = await fetch(`${apiBase}/api/pickups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const message = data?.error || "Request failed";
        throw new Error(message);
      }

      setFormNote("Thanks! We will contact you shortly for pickup details.");
      form.reset();
    } catch (error) {
      setFormNote(error.message || "Sorry, we could not save your request. Please call us.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const loadAdmin = async () => {
    if (adminLoading) return;
    setAdminLoading(true);
    setAdminError("");

    try {
      const response = await fetch(`${apiBase}/api/pickups?limit=50`);
      if (!response.ok) {
        throw new Error("Failed to load requests.");
      }
      const data = await response.json();
      setAdminItems(Array.isArray(data.items) ? data.items : []);
    } catch (error) {
      setAdminError("Unable to load pickup requests.");
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <>
      <header className="site-header" id="top">
        <div className="container nav">
          <div className="brand">
            <div className="logo" aria-hidden="true">
              ST
            </div>
            <div className="brand-text">
              <div className="brand-name">ST Courier Pvt Ltd</div>
              <div className="brand-branch">
                Dindigul Bus Stand Branch (DDL)
              </div>
            </div>
          </div>
          <nav className="nav-links" aria-label="Primary">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#pickup">Pickup</a>
            <a href="#contact">Contact</a>
            <a href="#admin">Admin</a>
          </nav>
          <div className="nav-actions">
            <div className="lang-toggle" role="group" aria-label="Language">
              <button
                type="button"
                className={`lang-btn ${lang === "both" ? "is-active" : ""}`}
                aria-pressed={lang === "both"}
                onClick={() => setLang("both")}
              >
                EN + தமிழ்
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === "en" ? "is-active" : ""}`}
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                English
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === "ta" ? "is-active" : ""}`}
                aria-pressed={lang === "ta"}
                onClick={() => setLang("ta")}
              >
                தமிழ்
              </button>
            </div>
            <a className="btn btn-primary" href="#contact">
              Book a Pickup
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="container hero-grid">
            <div className="hero-content">
              <div className="hero-badge">Fast • Reliable • Affordable</div>
              <h1>
                <span className="lang lang-en">
                  Fast, Reliable & Affordable Courier Services in Dindigul
                </span>
                <span className="lang lang-ta">
                  திண்டுக்கலில் விரைவான, நம்பகமான மற்றும் விலைமிதமான கூரியர் சேவை
                </span>
              </h1>
              <p className="lead">
                <span className="lang lang-en">
                  Doorstep pickup, secure handling, and nationwide reach from the
                  Dindigul Bus Stand Branch.
                </span>
                <span className="lang lang-ta">
                  வீட்டிலிருந்தே பெறும் வசதி, பாதுகாப்பான கையாளுதல், இந்தியா
                  முழுவதும் அனுப்பும் வசதி.
                </span>
              </p>
              <div className="cta-row">
                <a className="btn btn-primary" href="#contact">
                  Book a Pickup
                </a>
                <a className="btn btn-outline" href={`tel:${phoneLink}`}>
                  Call Now
                </a>
                <a
                  className="btn btn-whatsapp"
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp Pickup
                </a>
              </div>
              <p className="hero-phone">Call: {phoneDisplay}</p>
            </div>
            <div className="hero-media" aria-hidden="true">
              <svg
                viewBox="0 0 640 480"
                role="img"
                aria-label="Courier delivery truck"
              >
                <rect
                  x="40"
                  y="140"
                  width="360"
                  height="180"
                  rx="18"
                  fill="#FFFFFF"
                  stroke="#C6D6F5"
                  strokeWidth="4"
                />
                <rect
                  x="400"
                  y="200"
                  width="160"
                  height="120"
                  rx="14"
                  fill="#FFFFFF"
                  stroke="#C6D6F5"
                  strokeWidth="4"
                />
                <rect x="80" y="170" width="120" height="40" rx="8" fill="#E53935" />
                <rect x="100" y="230" width="180" height="60" rx="10" fill="#0B3D91" />
                <circle cx="160" cy="330" r="28" fill="#0A2C6B" />
                <circle cx="460" cy="330" r="28" fill="#0A2C6B" />
                <circle cx="160" cy="330" r="12" fill="#F7F9FC" />
                <circle cx="460" cy="330" r="12" fill="#F7F9FC" />
                <rect x="420" y="220" width="90" height="50" rx="8" fill="#EAF1FF" />
              </svg>
            </div>
          </div>
        </section>

        <section className="trust">
          <div className="container trust-grid">
            <div className="trust-card">
              <div className="trust-icon"></div>
              <div className="trust-title">Same-Day Pickup</div>
              <div className="trust-sub">அதே நாள் பிக்கப்</div>
            </div>
            <div className="trust-card">
              <div className="trust-icon red"></div>
              <div className="trust-title">Live Tracking</div>
              <div className="trust-sub">நேரடி நிலை அறிக்கை</div>
            </div>
            <div className="trust-card">
              <div className="trust-icon"></div>
              <div className="trust-title">Affordable Rates</div>
              <div className="trust-sub">சிக்கனமான கட்டணம்</div>
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="container split">
            <div>
              <h2>
                <span className="lang lang-en">About Us</span>
                <span className="lang lang-ta">எங்களை பற்றி</span>
              </h2>
              <h3 className="subhead">
                ST Courier Private Limited — Dindigul Bus Stand Branch (DDL)
              </h3>
              <p>
                <span className="lang lang-en">
                  We are an authorized franchise providing trusted courier &
                  logistics services across Dindigul city and nearby localities.
                  Reliable reach, careful handling, and friendly doorstep support.
                </span>
                <span className="lang lang-ta">
                  திண்டுக்கல் மற்றும் அருகிலுள்ள பகுதிகளுக்கு நம்பகமான கூரியர்
                  சேவையை வழங்கும் அங்கீகரிக்கப்பட்ட பிராஞ்சைஸ். பாதுகாப்பான
                  கையாளுதல் மற்றும் வீட்டு வாசல் சேவை.
                </span>
              </p>
            </div>
            <div className="card highlight">
              <ul className="ticks">
                <li>Domestic & International Coverage</li>
                <li>Doorstep Pickup & Delivery</li>
                <li>Affordable & Transparent Charges</li>
              </ul>
              <div className="muted">
                நம்பகமான சேவை • விரைவான டெலிவரி • உள்ளூர் ஆதரவு
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="services">
          <div className="container">
            <h2>
              <span className="lang lang-en">Services</span>
              <span className="lang lang-ta">சேவைகள்</span>
            </h2>
            <p className="muted">
              Domestic & international coverage with flexible pickup and delivery
              options.
            </p>
            <div className="services-grid">
              <article className="service-card">
                <div className="service-icon"></div>
                <h4>Domestic Courier</h4>
                <p>India-wide deliveries / இந்தியா முழுவதும் டெலிவரி</p>
              </article>
              <article className="service-card">
                <div className="service-icon red"></div>
                <h4>International Courier</h4>
                <p>Global shipping / உலகளாவிய அனுப்புதல்</p>
              </article>
              <article className="service-card">
                <div className="service-icon"></div>
                <h4>E-commerce Shipping</h4>
                <p>Marketplace & parcel support / வணிக பார்சல் ஆதரவு</p>
              </article>
              <article className="service-card">
                <div className="service-icon red"></div>
                <h4>Priority / Express</h4>
                <p>Fastest delivery / விரைந்த டெலிவரி</p>
              </article>
              <article className="service-card">
                <div className="service-icon"></div>
                <h4>To-Pay Courier</h4>
                <p>Pay on delivery / பெற்றுக் கொடுக்க பணம்</p>
              </article>
              <article className="service-card">
                <div className="service-icon red"></div>
                <h4>Doorstep Pickup & Delivery</h4>
                <p>Easy booking / வீட்டிலிருந்து பெறும் வசதி</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section pickup" id="pickup">
          <div className="container">
            <h2 className="white">
              <span className="lang lang-en">Doorstep Pickup</span>
              <span className="lang lang-ta">வீட்டு வாசல் பிக்கப்</span>
            </h2>
            <p className="light">
              Book easily, pack safely, and we collect at your doorstep.
              Affordable charges with local support.
            </p>
            <p className="light">
              எளிதில் முன்பதிவு செய்யுங்கள், பாதுகாப்பாகப் பேக் செய்யுங்கள்,
              உங்கள் வீட்டு வாசலில் நாம் பெறுவோம்.
            </p>
            <div className="steps">
              <div className="step">
                <h4>1. Book a Pickup</h4>
                <p>முன்பதிவு செய்யுங்கள்</p>
              </div>
              <div className="step">
                <h4>2. Pack Securely</h4>
                <p>பாதுகாப்பாகப் பேக் செய்யுங்கள்</p>
              </div>
              <div className="step">
                <h4>3. We Pick & Deliver</h4>
                <p>நாங்கள் எடுத்து அனுப்புவோம்</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="contact">
          <div className="container split">
            <div>
              <h2>
                <span className="lang lang-en">Contact Us</span>
                <span className="lang lang-ta">தொடர்புக்கு</span>
              </h2>
              <p>
                Call or WhatsApp for doorstep pickup. Visit our branch near
                Dindigul Bus Stand.
              </p>
              <div className="contact-block">
                <strong>Address</strong>
                <div>{addressText}</div>
              </div>
              <div className="contact-block">
                <strong>Phone</strong>
                <div>
                  <a href={`tel:${phoneLink}`}>{phoneDisplay}</a>
                </div>
              </div>
              <div className="map">
                <iframe
                  title="ST Courier Dindigul location"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  src={mapSrc}
                ></iframe>
              </div>
            </div>
            <div className="card form-card">
              <h3>Pickup Request Form</h3>
              <form id="pickup-form" onSubmit={handleSubmit} noValidate>
                <label>
                  <span>Name</span>
                  <input type="text" name="name" placeholder="Your name" required />
                </label>
                <label>
                  <span>Phone</span>
                  <input type="tel" name="phone" placeholder="Mobile number" required />
                </label>
                <label>
                  <span>Pickup Address</span>
                  <input
                    type="text"
                    name="address"
                    placeholder="Pickup location"
                    required
                  />
                </label>
                <label>
                  <span>Message</span>
                  <textarea
                    name="message"
                    rows="4"
                    placeholder="Parcel details or preferred time"
                  ></textarea>
                </label>
                <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Request"}
                </button>
                <p className="form-note" aria-live="polite">
                  {formNote}
                </p>
              </form>
            </div>
          </div>
        </section>
        <section className="section admin" id="admin">
          <div className="container">
            <h2>Admin — Pickup Requests</h2>
            <p className="muted">
              Latest 50 requests (local use). Click refresh to load.
            </p>
            <div className="admin-actions">
              <button className="btn btn-outline" type="button" onClick={loadAdmin} disabled={adminLoading}>
                {adminLoading ? "Loading..." : "Refresh Requests"}
              </button>
              {adminError ? <span className="admin-error">{adminError}</span> : null}
            </div>
            <div className="admin-table">
              <div className="admin-row admin-header">
                <div>Date</div>
                <div>Name</div>
                <div>Phone</div>
                <div>Address</div>
                <div>Message</div>
              </div>
              {adminItems.length === 0 ? (
                <div className="admin-row admin-empty">
                  <div>No requests loaded.</div>
                </div>
              ) : (
                adminItems.map((item) => (
                  <div className="admin-row" key={item.id}>
                    <div>{new Date(item.created_at).toLocaleString()}</div>
                    <div>{item.name}</div>
                    <div>{item.phone}</div>
                    <div>{item.address}</div>
                    <div>{item.message || "-"}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-title">
            ST Courier Pvt Ltd — Dindigul Bus Stand Branch (DDL)
          </div>
          <div className="footer-text">{addressText}</div>
          <div className="footer-text">Phone: {phoneDisplay}</div>
          <div className="footer-text">
            Authorized Franchise of ST Courier Private Limited
          </div>
        </div>
      </footer>

      <a
        className="whatsapp-float"
        href={whatsappLink}
        target="_blank"
        rel="noopener"
        aria-label="WhatsApp pickup"
      >
        WhatsApp Pickup
      </a>
    </>
  );
}

export default App;

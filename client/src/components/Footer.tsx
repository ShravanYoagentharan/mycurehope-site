import { Link } from "wouter";

const navLinks = [
  { label: "Search database", href: "/search" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Get involved", href: "/get-involved" },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand-link brand-link-footer">
            <img src="/logo.png" alt="" className="brand-mark" />
            <span className="brand-wordmark">
              MyCure<span>Hope</span>
            </span>
          </Link>
          <p>
            A nonprofit medical information platform helping patients, families,
            and caregivers search accredited treatment data with clarity.
          </p>
          <p className="footer-disclaimer">
            Medical disclaimer: MyCureHope is for educational purposes only and
            is not a substitute for professional medical advice, diagnosis, or
            treatment.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Explore</h2>
          <ul className="footer-list">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-list">
            <li>
              <a href="mailto:contact@mycurehope.org">contact@mycurehope.org</a>
            </li>
            <li>
              <a href="mailto:info@mycurehope.org">info@mycurehope.org</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom section-shell">
        <span>© {new Date().getFullYear()} MyCureHope. All rights reserved.</span>
        <span>FDA, NIH, Health.gov, and NLM source aggregation.</span>
      </div>
    </footer>
  );
}

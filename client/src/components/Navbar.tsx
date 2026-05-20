import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Search", href: "/search" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
  { label: "Get Involved", href: "/get-involved" },
];

export default function Navbar() {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <nav className="site-nav" aria-label="Primary navigation">
        <Link href="/" className="brand-link" aria-label="MyCureHope home">
          <img src="/logo.png" alt="" className="brand-mark" />
          <span className="brand-wordmark">
            MyCure<span>Hope</span>
          </span>
        </Link>

        <div className="nav-links">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${location === link.href ? "is-active" : ""}`}
              aria-current={location === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link href="/search" className="nav-cta">
          <Search size={17} aria-hidden="true" />
          Search
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`mobile-nav-link ${location === link.href ? "is-active" : ""}`}
              aria-current={location === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

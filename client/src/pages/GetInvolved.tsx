import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { HeartHandshake, Mail, Megaphone, Stethoscope } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";

const paths = [
  {
    icon: <Stethoscope size={28} aria-hidden="true" />,
    title: "Advise medically",
    text: "Physicians, pharmacists, researchers, and clinical specialists can help review content standards and source coverage.",
  },
  {
    icon: <HeartHandshake size={28} aria-hidden="true" />,
    title: "Support the mission",
    text: "Help keep MyCureHope free, maintain the database experience, and expand source coverage for more patients.",
  },
  {
    icon: <Megaphone size={28} aria-hidden="true" />,
    title: "Share feedback",
    text: "Patients, caregivers, and partners can flag confusing information, missing topics, or opportunities to improve access.",
  },
];

export default function GetInvolved() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    interest: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setFormData({ name: "", email: "", interest: "", message: "" });
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="page">
      <Navbar />
      <main id="main-content">
        <section className="hero-band">
          <MedicalMotion />
          <div className="hero-inner">
            <p className="eyebrow">Get involved</p>
            <h1 className="hero-title">Help make medical information easier to reach.</h1>
            <p className="hero-copy">
              MyCureHope grows through medical advisors, patient feedback,
              thoughtful partnerships, and supporters who believe clear health
              information should be available to everyone.
            </p>
          </div>
        </section>

        <section className="section-pad">
          <div className="section-shell">
            <p className="section-kicker">Ways to contribute</p>
            <h2 className="section-title">Choose the path that fits your expertise.</h2>
            <div className="involvement-grid">
              {paths.map((path) => (
                <article className="surface-card involvement-card" key={path.title}>
                  <div className="involvement-icon">{path.icon}</div>
                  <h3>{path.title}</h3>
                  <p>{path.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section">
          <div className="section-shell contact-layout">
            <div>
              <p className="section-kicker">Contact</p>
              <h2 className="section-title">Tell us how you would like to help.</h2>
              <p className="section-lede">
                Reach out as a medical professional, researcher, partner,
                patient, caregiver, or supporter. The form shows a confirmation
                in this demo; you can also email the team directly.
              </p>
              <a href="mailto:contact@mycurehope.org" className="contact-direct">
                <Mail size={18} aria-hidden="true" />
                contact@mycurehope.org
              </a>
            </div>

            <form className="contact-form surface-card" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="name">Name</label>
                <input id="name" name="name" value={formData.name} onChange={handleChange} required placeholder="Your name" />
              </div>
              <div className="form-field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" />
              </div>
              <div className="form-field">
                <label htmlFor="interest">Interest</label>
                <select id="interest" name="interest" value={formData.interest} onChange={handleChange} required>
                  <option value="">Select an option</option>
                  <option value="advising">Joining as a medical advisor</option>
                  <option value="support">Supporting the mission</option>
                  <option value="partnership">Partnership opportunities</option>
                  <option value="feedback">Providing feedback</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={6}
                  placeholder="Share a few details..."
                />
              </div>
              <button type="submit" className="primary-action form-submit">
                {submitted ? "Message received" : "Send message"}
              </button>
            </form>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .involvement-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
          margin-top: 2rem;
        }

        .involvement-card {
          padding: 1.35rem;
        }

        .involvement-icon {
          display: inline-flex;
          width: 48px;
          height: 48px;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #195754;
          color: #fff;
        }

        .involvement-card h3 {
          margin: 1rem 0 0.45rem;
          font-size: 1.25rem;
        }

        .involvement-card p {
          margin: 0;
          color: #536769;
          line-height: 1.65;
        }

        .contact-section {
          padding: 5rem 0;
          background: #fff;
        }

        .contact-layout {
          display: grid;
          grid-template-columns: minmax(0, 0.85fr) minmax(320px, 1fr);
          gap: 3rem;
          align-items: start;
        }

        .contact-direct {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1.4rem;
          color: #195754;
          font-weight: 900;
          text-decoration: none;
        }

        .contact-form {
          display: grid;
          gap: 1rem;
          padding: 1.35rem;
        }

        .form-field {
          display: grid;
          gap: 0.4rem;
        }

        .form-field label {
          color: #102c2f;
          font-size: 0.9rem;
          font-weight: 850;
        }

        .form-field input,
        .form-field select,
        .form-field textarea {
          width: 100%;
          border: 1px solid rgba(16, 44, 47, 0.16);
          border-radius: 8px;
          background: #fff;
          color: #102c2f;
          padding: 0.85rem 0.9rem;
          outline: 0;
        }

        .form-field input:focus,
        .form-field select:focus,
        .form-field textarea:focus {
          border-color: #bf5b39;
          box-shadow: 0 0 0 3px rgba(191, 91, 57, 0.2);
        }

        .form-field textarea {
          resize: vertical;
        }

        .form-submit {
          border: 0;
          width: 100%;
        }

        @media (max-width: 860px) {
          .contact-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

import { Link } from "wouter";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";

type Person = {
  initials: string;
  name: string;
  role: string;
  bio: string;
  email?: string;
  group: "Founder" | "Advisor";
};

const people: Person[] = [
  {
    initials: "SY",
    name: "Shravan Yoagentharan",
    role: "Cofounder",
    group: "Founder",
    bio: "Centennial High School, Ellicott City student leading technical architecture and platform expansion for the disease treatment database.",
    email: "ShravanYoagentharan@gmail.com",
  },
  {
    initials: "CC",
    name: "Carolyn Cao",
    role: "Technical Lead",
    group: "Founder",
    bio: "Phillips Academy student in Andover, Massachusetts and cofounder helping advance MyCureHope's mission to make trusted medical information more accessible.",
    email: "CaoCarolyn4@gmail.com",
  },
  {
    initials: "BC",
    name: "Brad Cao",
    role: "Cofounder",
    group: "Founder",
    bio: "Columbia University student overseeing the search build and technical development. Co-developed the open-source disease treatment database serving tens of thousands of users globally.",
    email: "bc3316@columbia.edu",
  },
  {
    initials: "MS",
    name: "Mark Shi",
    role: "Cofounder",
    group: "Founder",
    bio: "University of California, Berkeley student and cofounder helping advance MyCureHope's mission to make treatment information easier to access and understand.",
    email: "MarkShi@berkeley.edu",
  },
  {
    initials: "JY",
    name: "Jason Yu",
    role: "Cofounder",
    group: "Founder",
    bio: "Winston Churchill High School student and cofounder helping advance MyCureHope's mission to make trusted medical information easier to access.",
  },
  {
    initials: "SC",
    name: "Dr. Steven Cunningham",
    role: "Medical Advisor",
    group: "Advisor",
    bio: "MD at St. Agnes Hospital in Baltimore. Supports clinical accuracy and professional standards across the platform.",
  },
];

const values = [
  ["Accuracy", "Source-linked medical information from FDA, NIH, Health.gov, and NLM datasets."],
  ["Accessibility", "Free, searchable, readable information for patients and caregivers."],
  ["Privacy", "The search experience is designed to avoid storing personal search history on MyCureHope servers."],
  ["Humility", "Clear disclaimers and source links keep the platform educational, not a replacement for care."],
];

export default function About() {
  return (
    <div className="page">
      <Navbar />
      <main id="main-content">
        <section className="hero-band">
          <MedicalMotion />
          <div className="hero-inner">
            <p className="eyebrow">About MyCureHope</p>
            <h1 className="hero-title">A nonprofit built to make trusted care information easier to reach.</h1>
            <p className="hero-copy">
              MyCureHope brings accredited medical sources into one calm,
              searchable experience for people navigating drugs, conditions,
              symptoms, procedures, and supplements.
            </p>
          </div>
        </section>

        <section className="section-pad">
          <div className="section-shell about-intro">
            <div>
              <p className="section-kicker">The people</p>
              <h2 className="section-title">Small team, serious source standards.</h2>
            </div>
            <p className="section-lede">
              The platform began as a student-led response to fragmented
              medical information. Its database and interface were developed
              with guidance from medical professionals so patients can start
              from reputable sources instead of scattered search results.
            </p>
          </div>
        </section>

        <section className="people-section">
          <div className="section-shell people-grid">
            {people.map((person) => (
              <article className="person-card surface-card" key={person.name}>
                <div className={`person-initials ${person.group === "Advisor" ? "advisor" : ""}`}>
                  {person.initials}
                </div>
                <div className="person-meta">
                  {person.group === "Advisor" && <span>{person.group}</span>}
                  <h3>{person.name}</h3>
                  <p className="person-role">{person.role}</p>
                </div>
                <p>{person.bio}</p>
                {person.email && (
                  <a href={`mailto:${person.email}`} className="person-email">
                    <Mail size={15} aria-hidden="true" />
                    {person.email}
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="section-pad">
          <div className="section-shell split-section">
            <div>
              <p className="section-kicker">What we stand for</p>
              <h2 className="section-title">Health information should be clear without becoming casual.</h2>
              <p className="section-lede">
                The site is intentionally simple: search, compare, open the
                official source, and talk with a qualified clinician before
                making medical decisions.
              </p>
            </div>
            <div className="value-list">
              {values.map(([title, text]) => (
                <div className="value-row" key={title}>
                  <ShieldCheck size={20} aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="source-section">
          <div className="section-shell">
            <p className="section-kicker">Trusted data sources</p>
            <h2 className="section-title">Official sources stay visible.</h2>
            <div className="source-grid">
              {[
                ["FDA", "Food and Drug Administration", "https://www.fda.gov"],
                ["NIH MedlinePlus", "National Institutes of Health", "https://medlineplus.gov"],
                ["Health.gov", "U.S. Department of Health & Human Services", "https://health.gov"],
                ["NLM RxNav", "National Library of Medicine", "https://rxnav.nlm.nih.gov"],
              ].map(([name, desc, url]) => (
                <a href={url} target="_blank" rel="noopener noreferrer" className="source-card" key={name}>
                  <strong>{name}</strong>
                  <span>{desc}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="section-shell cta-inner">
            <div>
              <p className="section-kicker">Use the database</p>
              <h2 className="section-title">Start with a search, then check the source.</h2>
            </div>
            <Link href="/search" className="primary-action">
              Search now
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .about-intro {
          display: grid;
          grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
          gap: 3rem;
          align-items: start;
        }

        .people-section {
          padding: 0 0 5.5rem;
        }

        .people-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }

        .person-card {
          display: flex;
          flex-direction: column;
          min-height: 100%;
          padding: 1.35rem;
        }

        .person-initials {
          display: inline-flex;
          width: 50px;
          height: 50px;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #195754;
          color: #fff;
          font-weight: 900;
        }

        .person-initials.advisor {
          background: #bf5b39;
        }

        .person-meta span {
          display: inline-flex;
          align-items: center;
          width: fit-content;
          margin: 1rem 0 0.3rem;
          border-radius: 999px;
          background: #eef4ef;
          color: #195754;
          padding: 0.28rem 0.58rem;
          font-size: 0.76rem;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .person-card h3 {
          margin: 0;
          font-size: 1.35rem;
        }

        .person-role {
          margin: 0.2rem 0 1rem;
          color: #195754;
          font-weight: 800;
        }

        .person-card p:not(.person-role) {
          flex: 1;
          color: #536769;
          line-height: 1.65;
        }

        .person-email {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          max-width: 100%;
          color: #195754;
          font-size: clamp(0.68rem, 1.4vw, 0.82rem);
          font-weight: 800;
          line-height: 1.35;
          text-decoration: none;
          white-space: nowrap;
        }

        .person-email svg {
          flex: 0 0 auto;
        }

        .value-list {
          display: grid;
          gap: 0.85rem;
        }

        .value-row {
          display: grid;
          grid-template-columns: 28px 1fr;
          gap: 0.85rem;
          padding: 1rem;
          border-bottom: 1px solid rgba(16, 44, 47, 0.12);
        }

        .value-row svg {
          color: #195754;
          margin-top: 0.25rem;
        }

        .value-row h3,
        .value-row p {
          margin: 0;
        }

        .value-row p {
          margin-top: 0.25rem;
          color: #536769;
          line-height: 1.65;
        }

        .source-section {
          padding: 5rem 0;
          background: #fff;
        }

        .source-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1rem;
          margin-top: 2rem;
        }

        .source-card {
          display: grid;
          gap: 0.4rem;
          min-height: 120px;
          border: 1px solid rgba(16, 44, 47, 0.12);
          border-radius: 8px;
          padding: 1.2rem;
          color: #102c2f;
          text-decoration: none;
          background: #fbfaf6;
        }

        .source-card:hover {
          border-color: #195754;
        }

        .source-card span {
          color: #536769;
        }

        .cta-band {
          padding: 4rem 0;
          background: #e9ded1;
        }

        .cta-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
        }

        @media (max-width: 860px) {
          .about-intro,
          .split-section {
            grid-template-columns: 1fr;
          }

          .people-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .cta-inner {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media (max-width: 620px) {
          .people-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

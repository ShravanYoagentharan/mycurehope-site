import { Link } from "wouter";
import { useEffect, useState } from "react";
import { ArrowRight, Database, Globe2, Search, ShieldCheck, Sparkles, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";

const stats = [
  { label: "searches completed", value: 160000, suffix: "+" },
  { label: "users reached", value: 30000, suffix: "+" },
  { label: "drugs and conditions", value: 100000, suffix: "+" },
  { label: "countries", value: 78, suffix: "" },
];

const sources = ["FDA OpenFDA", "NIH MedlinePlus", "Health.gov", "NLM RxNav"];

function AnimatedStat({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1800;
    const start = performance.now();
    let frame = 0;

    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const formatted = value >= 1000 ? count.toLocaleString() : count.toString();

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

export default function Home() {
  return (
    <div className="page">
      <Navbar />
      <main id="main-content">
        <section className="hero-band">
          <MedicalMotion />
          <div className="hero-inner home-hero-grid">
            <div>
              <p className="eyebrow">Medical search, made human</p>
              <h1 className="hero-title">A clearer path through treatment information.</h1>
              <p className="hero-copy">
                MyCureHope helps patients and families search accredited medical data
                from FDA, NIH, Health.gov, and NLM sources without the clutter,
                panic, or jargon that usually gets in the way.
              </p>
              <div className="hero-actions">
                <Link href="/search" className="primary-action">
                  <Search size={18} aria-hidden="true" />
                  Search the database
                </Link>
                <Link href="/about" className="secondary-action">
                  Meet the team
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="hero-search-panel" aria-label="Database feature preview">
              <div className="panel-topline">
                <span>Live source search</span>
                <ShieldCheck size={18} aria-hidden="true" />
              </div>
              <div className="mock-search">
                <Search size={18} aria-hidden="true" />
                <span>aspirin side effects</span>
              </div>
              <div className="mock-result">
                <div>
                  <strong>FDA label result</strong>
                  <p>Warnings, dosage, interactions, and official source links.</p>
                </div>
                <span>Drug</span>
              </div>
              <div className="mock-result">
                <div>
                  <strong>NIH topic result</strong>
                  <p>Plain-language health context from MedlinePlus.</p>
                </div>
                <span>Condition</span>
              </div>
              <div className="source-row">
                {sources.map((source) => (
                  <span key={source}>{source}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="stats-band" aria-label="MyCureHope impact statistics">
          <div className="section-shell stats-grid">
            {stats.map((stat) => (
              <div key={stat.label} className="stat-item">
                <strong>
                  <AnimatedStat value={stat.value} suffix={stat.suffix} />
                </strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="section-pad">
          <div className="section-shell split-section">
            <div>
              <p className="section-kicker">What it does</p>
              <h2 className="section-title">One search across trusted medical sources.</h2>
              <p className="section-lede">
                The treatment database aggregates drug labels, condition pages,
                wellness topics, procedures, supplements, and RxNorm medication
                entries while preserving links to the official source.
              </p>
            </div>
            <div className="card-grid">
              {[
                {
                  icon: <Database aria-hidden="true" />,
                  title: "Database-first",
                  text: "Search drugs, supplements, symptoms, conditions, and procedures from the existing live API layer.",
                },
                {
                  icon: <ShieldCheck aria-hidden="true" />,
                  title: "Source-linked",
                  text: "Results keep the FDA, NIH, Health.gov, or NLM source label and official URL visible.",
                },
                {
                  icon: <Sparkles aria-hidden="true" />,
                  title: "Readable",
                  text: "Dense medical text is surfaced in clean sections so people can scan before they dive deeper.",
                },
              ].map((item) => (
                <article className="surface-card feature-card" key={item.title}>
                  <div className="feature-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-pad story-band">
          <div className="section-shell split-section">
            <div className="timeline-card surface-card">
              {[
                ["2023", "Development begins with medical consultation and database research."],
                ["2024", "Public platform launches with accredited source aggregation."],
                ["2025", "Reaches 30,000+ users across 78 countries and is featured in The Wigwam."],
                ["2026", "Full-stack search integration brings live database functionality to the site."],
              ].map(([year, text]) => (
                <div className="timeline-row" key={year}>
                  <strong>{year}</strong>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="section-kicker">The mission</p>
              <h2 className="section-title">Built by students, guided by medical professionals.</h2>
              <p className="section-lede">
                MyCureHope was created to make medical information easier to
                reach for people who do not have time to navigate disconnected
                sources. The platform was developed with input from FDA
                professionals and hospital specialists, including Dr. Steven
                Cunningham, MD at St. Agnes Hospital in Baltimore.
              </p>
              <div className="mission-pills">
                <span><Users size={16} aria-hidden="true" /> Patient-centered</span>
                <span><Globe2 size={16} aria-hidden="true" /> Globally accessible</span>
                <span><ShieldCheck size={16} aria-hidden="true" /> Evidence-led</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="section-shell cta-inner">
            <div>
              <p className="section-kicker">Start here</p>
              <h2 className="section-title">Search treatments, conditions, and source data.</h2>
            </div>
            <Link href="/search" className="primary-action">
              Open search
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .home-hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.1fr) minmax(340px, 0.8fr);
          gap: 3rem;
          align-items: center;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.8rem;
          margin-top: 2rem;
        }

        .hero-search-panel {
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.9);
          color: #102c2f;
          padding: 1.1rem;
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.28);
        }

        .panel-topline {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #536769;
          font-size: 0.82rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .mock-search {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          margin: 1rem 0;
          border: 1px solid rgba(16, 44, 47, 0.12);
          border-radius: 8px;
          background: #fff;
          padding: 0.9rem;
          color: #536769;
        }

        .mock-result {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          border-top: 1px solid rgba(16, 44, 47, 0.1);
          padding: 1rem 0;
        }

        .mock-result p {
          margin: 0.25rem 0 0;
          color: #536769;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .mock-result span,
        .source-row span,
        .mission-pills span {
          border-radius: 999px;
          background: #eef4ef;
          color: #195754;
          padding: 0.35rem 0.65rem;
          font-size: 0.78rem;
          font-weight: 800;
          white-space: nowrap;
        }

        .source-row,
        .mission-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .stats-band {
          background: #fff;
          border-bottom: 1px solid rgba(16, 44, 47, 0.1);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }

        .stat-item {
          padding: 1.6rem 1rem;
          border-right: 1px solid rgba(16, 44, 47, 0.1);
        }

        .stat-item:last-child {
          border-right: 0;
        }

        .stat-item strong {
          display: block;
          color: #102c2f;
          font-size: clamp(1.8rem, 4vw, 3rem);
          font-variant-numeric: tabular-nums;
          line-height: 1;
        }

        .stat-item span {
          display: block;
          margin-top: 0.45rem;
          color: #536769;
          font-weight: 700;
        }

        .split-section {
          display: grid;
          grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
          gap: 3rem;
          align-items: start;
        }

        .feature-card {
          padding: 1.35rem;
        }

        .feature-icon {
          display: inline-flex;
          width: 42px;
          height: 42px;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #195754;
          color: #fff;
        }

        .feature-card h3 {
          margin: 1rem 0 0.45rem;
          font-size: 1.1rem;
        }

        .feature-card p {
          margin: 0;
          color: #536769;
          line-height: 1.65;
        }

        .story-band {
          background: #fff;
        }

        .timeline-card {
          padding: 1.4rem;
        }

        .timeline-row {
          display: grid;
          grid-template-columns: 72px 1fr;
          gap: 1rem;
          border-bottom: 1px solid rgba(16, 44, 47, 0.1);
          padding: 1rem 0;
        }

        .timeline-row:first-child {
          padding-top: 0;
        }

        .timeline-row:last-child {
          border-bottom: 0;
          padding-bottom: 0;
        }

        .timeline-row strong {
          color: #bf5b39;
        }

        .timeline-row p {
          margin: 0;
          color: #536769;
          line-height: 1.65;
        }

        .mission-pills {
          margin-top: 1.5rem;
        }

        .mission-pills span {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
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
          .home-hero-grid,
          .split-section,
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .hero-search-panel {
            min-width: 0;
          }

          .stat-item {
            border-right: 0;
            border-bottom: 1px solid rgba(16, 44, 47, 0.1);
          }

          .cta-inner {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

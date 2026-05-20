import { useState } from "react";
import { ChevronDown, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";

const faqs = [
  {
    question: "What is MyCureHope?",
    answer:
      "MyCureHope is a nonprofit platform that makes medical information easier to search and understand. It lets people search drugs, medications, supplements, symptoms, procedures, and health conditions using data from trusted medical sources.",
  },
  {
    question: "Is the information medically accurate?",
    answer:
      "The platform sources information from accredited databases including FDA OpenFDA, NIH MedlinePlus, Health.gov, and NLM RxNav. It was also developed in consultation with FDA professionals and hospital specialists to support high standards for accuracy.",
  },
  {
    question: "Can MyCureHope replace medical advice?",
    answer:
      "No. MyCureHope is for educational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider before making medical decisions.",
  },
  {
    question: "How does search work?",
    answer:
      "The search feature queries live public medical APIs and returns matching drugs, supplements, conditions, symptoms, and procedures. Each result keeps its source label and official source link visible.",
  },
  {
    question: "What data sources does MyCureHope use?",
    answer:
      "The current database feature aggregates FDA OpenFDA drug labels, NIH MedlinePlus topics, Health.gov MyHealthfinder resources, and National Library of Medicine RxNav medication entries.",
  },
  {
    question: "Is my search history stored?",
    answer:
      "MyCureHope does not store search history on its servers. Searches are performed through the browser against public source APIs.",
  },
  {
    question: "How can I report inaccurate information?",
    answer:
      "Please email info@mycurehope.org with the page, search term, source, and a short description of the issue. Accuracy reports are taken seriously.",
  },
  {
    question: "How can I get involved?",
    answer:
      "Medical professionals, researchers, partners, patients, and supporters can contact the team through the Get Involved page or by emailing contact@mycurehope.org.",
  },
  {
    question: "Is MyCureHope available in other languages?",
    answer:
      "MyCureHope is currently available in English. The team is interested in expanding access as the platform grows.",
  },
  {
    question: "How often is the data updated?",
    answer:
      "Search results are pulled from trusted source APIs, so source updates come from those official databases rather than a manually maintained static copy.",
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = question.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="faq-item surface-card">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={`${id}-answer`}
      >
        <span>{question}</span>
        <ChevronDown className={isOpen ? "open" : ""} size={22} aria-hidden="true" />
      </button>
      {isOpen && (
        <div id={`${id}-answer`} className="faq-answer">
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQ() {
  return (
    <div className="page">
      <Navbar />
      <main id="main-content">
        <section className="hero-band">
          <MedicalMotion />
          <div className="hero-inner">
            <p className="eyebrow">FAQ</p>
            <h1 className="hero-title">Clear answers before you search.</h1>
            <p className="hero-copy">
              What MyCureHope is, where its data comes from, and how to use it
              responsibly.
            </p>
          </div>
        </section>

        <section className="faq-section">
          <div className="faq-shell">
            {faqs.map((faq) => (
              <FAQItem key={faq.question} {...faq} />
            ))}
          </div>
        </section>

        <section className="contact-strip">
          <div className="section-shell">
            <Mail size={24} aria-hidden="true" />
            <h2>Still have a question?</h2>
            <a href="mailto:info@mycurehope.org">info@mycurehope.org</a>
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .faq-section {
          padding: 4rem 0 5rem;
        }

        .faq-shell {
          width: min(820px, calc(100% - 2rem));
          margin: 0 auto;
          display: grid;
          gap: 0.8rem;
        }

        .faq-item {
          overflow: hidden;
        }

        .faq-item button {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          border: 0;
          background: transparent;
          color: #102c2f;
          padding: 1.1rem 1.2rem;
          text-align: left;
          font-size: 1rem;
          font-weight: 850;
        }

        .faq-item svg {
          flex: 0 0 auto;
          color: #195754;
          transition: transform 0.18s ease;
        }

        .faq-item svg.open {
          transform: rotate(180deg);
        }

        .faq-answer {
          border-top: 1px solid rgba(16, 44, 47, 0.1);
          padding: 0 1.2rem 1.2rem;
        }

        .faq-answer p {
          margin: 1rem 0 0;
          color: #536769;
          line-height: 1.75;
        }

        .contact-strip {
          padding: 3rem 0;
          background: #e9ded1;
        }

        .contact-strip .section-shell {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .contact-strip h2 {
          margin: 0;
          font-size: 1.4rem;
        }

        .contact-strip a {
          color: #195754;
          font-weight: 900;
        }
      `}</style>
    </div>
  );
}

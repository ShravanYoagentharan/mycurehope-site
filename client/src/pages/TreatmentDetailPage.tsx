import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Link, useParams, useSearch } from "wouter";
import { AlertTriangle, ArrowLeft, Beaker, BookOpen, ExternalLink, Loader2, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";
import { getMockDetail, type SearchResult } from "@/lib/mockData";
import { titleCase } from "@/lib/utils";

type DetailSection = {
  title: string;
  content: string;
  icon: ReactElement;
};

type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] };

const sectionHeadingPattern =
  /\b(\d{1,2}(?:\.\d+)?\s+(?:[A-Z][A-Z/&,-]+|[A-Z][a-z]+)(?:\s+(?:[A-Z][A-Z/&,-]+|[A-Z][a-z]+)){0,5})\b/g;

function normalizeMedicalText(text: string, sectionTitle: string) {
  return text
    .replace(/\u00a0/g, " ")
    .replace(/[●▪◦]/g, "•")
    .replace(/\s*•\s*/g, " • ")
    .replace(/\s+/g, " ")
    .replace(/\[\s+/g, "[")
    .replace(/\s+\]/g, "]")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/([.;:])(?=\S)/g, "$1 ")
    .replace(new RegExp(`^\\s*\\d{1,2}(?:\\.\\d+)?\\s+${sectionTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`, "i"), "")
    .trim();
}

function blockKey(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function cleanHeading(text: string) {
  const withoutNumber = text.replace(/^\d{1,2}(?:\.\d+)?\s+/, "").trim();
  const knownHeadings = [
    "INDICATIONS AND USAGE",
    "CLINICAL PHARMACOLOGY",
    "MECHANISM OF ACTION",
    "PHARMACODYNAMICS",
    "PHARMACOKINETICS",
    "DOSAGE AND ADMINISTRATION",
    "ADVERSE REACTIONS",
    "DRUG INTERACTIONS",
    "CONTRAINDICATIONS",
    "WARNINGS",
    "STORAGE AND HANDLING",
  ];

  const upper = withoutNumber.toUpperCase();
  const match = knownHeadings.find((heading) => upper.startsWith(heading));
  if (match) {
    return match.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return withoutNumber;
}

function cleanListItem(text: string) {
  return text
    .replace(/\b(the management of|management of)\s*$/i, "")
    .replace(/\bNaproxen tablets.*$/i, "")
    .replace(/\bNaproxen sodium tablets.*$/i, "")
    .replace(/\btablets and naproxen sodium tablets.*$/i, "")
    .replace(/[.;:,]+$/g, "")
    .trim();
}

function splitListItemWithContinuation(text: string) {
  const continuation = text.search(/\b[A-Z][A-Za-z\s-]*(?:tablets|capsules|sodium tablets|oral suspension)\b.*\b(?:are|is|has|have|was|were)\b/);
  if (continuation > 12) {
    return {
      item: text.slice(0, continuation).trim(),
      continuation: text.slice(continuation).trim(),
    };
  }

  return { item: text.trim(), continuation: "" };
}

function sentenceBlocks(text: string): ContentBlock[] {
  const sentences = text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((part) => part.trim())
    .filter(Boolean);
  const blocks: ContentBlock[] = [];
  let current = "";

  for (const sentence of sentences.length ? sentences : [text]) {
    if ((current + " " + sentence).trim().length > 420 && current) {
      blocks.push({ type: "paragraph", text: current });
      current = sentence;
    } else {
      current = `${current} ${sentence}`.trim();
    }
  }

  if (current) blocks.push({ type: "paragraph", text: current });
  return blocks;
}

function dedupeBlocks(blocks: ContentBlock[]) {
  const seenText = new Set<string>();
  const cleaned: ContentBlock[] = [];

  for (const block of blocks) {
    if (block.type === "list") {
      const seenItems = new Set<string>();
      const items = block.items.filter((item) => {
        const key = blockKey(item);
        if (!key || seenItems.has(key) || seenText.has(key)) return false;
        seenItems.add(key);
        return true;
      });
      if (items.length) cleaned.push({ type: "list", items });
      continue;
    }

    const key = blockKey(block.text);
    if (!key || seenText.has(key)) continue;
    seenText.add(key);
    cleaned.push(block);
  }

  return cleaned;
}

function formatMedicalContent(text: string, sectionTitle: string): ContentBlock[] {
  const normalized = normalizeMedicalText(text, sectionTitle);
  if (!normalized) return [];

  const withHeadings = normalized.replace(sectionHeadingPattern, "\n$1\n");
  const pieces = withHeadings.split(/\n+/).map((part) => part.trim()).filter(Boolean);
  const blocks: ContentBlock[] = [];

  for (const piece of pieces) {
    const headingOnly = piece.match(/^\d{1,2}(?:\.\d+)?\s+[A-Za-z][A-Za-z\s/&,-]{3,}$/);
    if (headingOnly && piece.length < 80) {
      blocks.push({ type: "heading", text: cleanHeading(piece) });
      continue;
    }

    if (piece.includes("•")) {
      const [lead, ...items] = piece.split("•").map((part) => part.trim()).filter(Boolean);
      if (lead && !/^[,.;:]$/.test(lead)) {
        blocks.push(...sentenceBlocks(lead));
      }
      const cleanItems: string[] = [];
      const continuationBlocks: ContentBlock[] = [];

      for (const rawItem of items) {
        const { item, continuation } = splitListItemWithContinuation(rawItem);
        const cleanedItem = cleanListItem(item);
        if (cleanedItem.length > 1) cleanItems.push(cleanedItem);
        if (continuation) continuationBlocks.push(...sentenceBlocks(continuation));
      }

      if (cleanItems.length) blocks.push({ type: "list", items: cleanItems });
      blocks.push(...continuationBlocks);
      continue;
    }

    blocks.push(...sentenceBlocks(piece));
  }

  const cleanedBlocks = dedupeBlocks(blocks);
  return cleanedBlocks.length ? cleanedBlocks : [{ type: "paragraph", text: normalized }];
}

function DetailContentSection({ section }: { section: DetailSection }) {
  const [expanded, setExpanded] = useState(false);
  const blocks = formatMedicalContent(section.content, section.title);
  const shouldCollapse = blocks.length > 5 || section.content.length > 1400;
  const visibleBlocks = shouldCollapse && !expanded ? blocks.slice(0, 5) : blocks;

  return (
    <article className="surface-card detail-section">
      <h2>
        {section.icon}
        {section.title}
      </h2>
      <div className="formatted-medical-copy">
        {visibleBlocks.map((block, index) => {
          if (block.type === "heading") {
            return <h3 key={`${block.text}-${index}`}>{block.text}</h3>;
          }
          if (block.type === "list") {
            return (
              <ul key={`list-${index}`}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );
          }
          return <p key={`${block.text}-${index}`}>{block.text}</p>;
        })}
      </div>
      {shouldCollapse && (
        <button type="button" className="section-toggle" onClick={() => setExpanded((open) => !open)}>
          {expanded ? "Show less" : "Show more from official label"}
        </button>
      )}
    </article>
  );
}

export default function TreatmentDetailPage() {
  const params = useParams<{ name: string }>();
  const name = params?.name;
  const search = useSearch();
  const searchParams = new URLSearchParams(search);
  const type = (searchParams.get("type") || "drug") as "drug" | "condition";
  const decodedName = decodeURIComponent(name || "");

  const [detail, setDetail] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getMockDetail(decodedName, type).then((result) => {
      if (cancelled) return;
      setDetail(result.found ? result.data : null);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [decodedName, type]);

  const sections: DetailSection[] = detail
    ? [
        { title: "Overview", content: detail.purpose || detail.description, icon: <BookOpen size={19} aria-hidden="true" /> },
        { title: "How it works", content: detail.howItWorks, icon: <Beaker size={19} aria-hidden="true" /> },
        { title: "Dosage and administration", content: detail.dosage, icon: <BookOpen size={19} aria-hidden="true" /> },
        { title: "Side effects", content: detail.sideEffects, icon: <AlertTriangle size={19} aria-hidden="true" /> },
        { title: "Warnings", content: detail.warnings, icon: <ShieldAlert size={19} aria-hidden="true" /> },
        { title: "Drug interactions", content: detail.interactions, icon: <AlertTriangle size={19} aria-hidden="true" /> },
        { title: "Contraindications", content: detail.contraindications, icon: <ShieldAlert size={19} aria-hidden="true" /> },
        { title: "Storage", content: detail.storage, icon: <BookOpen size={19} aria-hidden="true" /> },
      ].filter((section): section is DetailSection => Boolean(section.content && section.content.length > 10))
    : [];

  return (
    <div className="page detail-page">
      <Navbar />
      <main id="main-content">
        {loading ? (
          <section className="detail-loading" aria-live="polite">
            <Loader2 size={38} aria-hidden="true" />
            <p>Loading official source data...</p>
          </section>
        ) : (
          <>
            <section className="detail-hero">
              <MedicalMotion />
              <div className="section-shell">
                <Link href="/search" className="back-link">
                  <ArrowLeft size={18} aria-hidden="true" />
                  Back to search
                </Link>
                <span className="detail-type">{type === "drug" ? "Drug or medication" : "Condition or procedure"}</span>
                <h1>{titleCase(detail?.name || decodedName)}</h1>
                <div className="detail-meta-grid">
                  {detail?.genericName && (
                    <div>
                      <span>Generic name</span>
                      <strong>{titleCase(detail.genericName)}</strong>
                    </div>
                  )}
                  {detail?.manufacturer && (
                    <div>
                      <span>Manufacturer</span>
                      <strong>{detail.manufacturer}</strong>
                    </div>
                  )}
                  <div>
                    <span>Source</span>
                    <strong>{detail?.source || "FDA / NIH"}</strong>
                  </div>
                </div>
                <a href={detail?.sourceUrl || "#"} target="_blank" rel="noopener noreferrer" className="source-link">
                  View official source
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
            </section>

            <section className="detail-content">
              <div className="section-shell detail-layout">
                <aside className="disclaimer-card surface-card">
                  <ShieldAlert size={22} aria-hidden="true" />
                  <h2>Medical disclaimer</h2>
                  <p>
                    This information is for educational purposes only and is not
                    a substitute for professional medical advice, diagnosis, or
                    treatment. Always consult a doctor or pharmacist.
                  </p>
                </aside>

                <div className="detail-sections">
                  {!detail && (
                    <div className="surface-card fallback-card">
                      <h2>We could not load full details for {decodedName}.</h2>
                      <p>
                        Try searching directly on{" "}
                        <a href={`https://www.fda.gov/search?s=${encodeURIComponent(decodedName)}`} target="_blank" rel="noopener noreferrer">
                          FDA.gov
                        </a>{" "}
                        or{" "}
                        <a href={`https://medlineplus.gov/search/?query=${encodeURIComponent(decodedName)}`} target="_blank" rel="noopener noreferrer">
                          MedlinePlus.gov
                        </a>
                        .
                      </p>
                    </div>
                  )}

                  {sections.map((section) => (
                    <DetailContentSection section={section} key={section.title} />
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />

      <style>{`
        .detail-loading {
          min-height: 55vh;
          display: grid;
          place-items: center;
          align-content: center;
          gap: 1rem;
          color: #536769;
        }

        .detail-loading svg {
          color: #bf5b39;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .detail-hero {
          position: relative;
          overflow: hidden;
          padding: 3.5rem 0 3rem;
          background:
            linear-gradient(120deg, rgba(16, 44, 47, 0.96), rgba(25, 87, 84, 0.88)),
            url("https://images.unsplash.com/photo-1583912267550-d44c543e349d?auto=format&fit=crop&w=1800&q=80");
          background-position: center;
          background-size: cover;
          color: #fff;
        }

        .back-link,
        .source-link {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          color: #f0c09d;
          font-weight: 900;
          text-decoration: none;
        }

        .detail-type {
          display: block;
          margin-top: 2rem;
          color: #f0c09d;
          font-size: 0.78rem;
          font-weight: 900;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .detail-hero h1 {
          max-width: 900px;
          margin: 0.6rem 0 0;
          font-size: clamp(2.4rem, 6vw, 5rem);
          line-height: 1;
          font-weight: 850;
        }

        .detail-meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          gap: 0.75rem;
          max-width: 900px;
          margin: 2rem 0 1rem;
        }

        .detail-meta-grid div {
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.1);
          padding: 0.9rem;
        }

        .detail-meta-grid span {
          display: block;
          margin-bottom: 0.25rem;
          color: rgba(255, 255, 255, 0.68);
          font-size: 0.78rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .detail-content {
          padding: 3rem 0 5rem;
        }

        .detail-layout {
          display: grid;
          grid-template-columns: minmax(220px, 0.35fr) minmax(0, 1fr);
          gap: 1rem;
          align-items: start;
        }

        .disclaimer-card {
          position: sticky;
          top: 92px;
          padding: 1.2rem;
          background: #fff8ea;
        }

        .disclaimer-card svg {
          color: #a45b20;
        }

        .disclaimer-card h2 {
          margin: 0.7rem 0 0.5rem;
          font-size: 1.1rem;
        }

        .disclaimer-card p,
        .fallback-card p,
        .detail-section p {
          color: #536769;
          line-height: 1.7;
        }

        .detail-sections {
          display: grid;
          gap: 0.9rem;
        }

        .fallback-card,
        .detail-section {
          padding: 1.45rem;
          overflow: hidden;
        }

        .fallback-card h2,
        .detail-section h2 {
          margin: 0 0 0.9rem;
          font-size: 1.35rem;
        }

        .detail-section h2 {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          color: #102c2f;
        }

        .detail-section h2 svg {
          color: #195754;
        }

        .formatted-medical-copy {
          max-width: 76ch;
        }

        .formatted-medical-copy h3 {
          margin: 1.15rem 0 0.45rem;
          color: #195754;
          font-size: 0.92rem;
          font-weight: 900;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .detail-section p {
          margin: 0 0 0.9rem;
          font-size: 1rem;
          overflow-wrap: anywhere;
        }

        .detail-section p:last-child {
          margin-bottom: 0;
        }

        .formatted-medical-copy ul {
          display: grid;
          gap: 0.45rem;
          margin: 0.65rem 0 1rem;
          padding: 0;
          list-style: none;
        }

        .formatted-medical-copy li {
          position: relative;
          padding-left: 1.2rem;
          color: #536769;
          font-size: 1rem;
          line-height: 1.65;
        }

        .formatted-medical-copy li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.72em;
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: #195754;
        }

        .section-toggle {
          margin-top: 0.5rem;
          border: 1px solid rgba(25, 87, 84, 0.18);
          border-radius: 999px;
          background: #eef4ef;
          color: #195754;
          padding: 0.62rem 0.9rem;
          font-weight: 900;
        }

        .section-toggle:hover {
          background: #195754;
          color: #fff;
        }

        .fallback-card a {
          color: #195754;
          font-weight: 900;
        }

        @media (max-width: 860px) {
          .detail-layout {
            grid-template-columns: 1fr;
          }

          .disclaimer-card {
            position: static;
          }
        }
      `}</style>
    </div>
  );
}

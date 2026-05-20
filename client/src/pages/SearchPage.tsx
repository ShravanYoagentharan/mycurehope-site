import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { Link } from "wouter";
import { Activity, Beaker, ClipboardPlus, Database, FlaskConical, Loader2, Search as SearchIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MedicalMotion from "@/components/MedicalMotion";
import { searchMockData, type SearchResult } from "@/lib/mockData";
import { titleCase } from "@/lib/utils";

type Filter = "all" | "drug" | "condition";

const TYPE_CONFIG: Record<
  string,
  { label: string; className: string; icon: ReactNode }
> = {
  drug: { label: "Drug", className: "type-drug", icon: <Beaker size={15} aria-hidden="true" /> },
  supplement: { label: "Supplement", className: "type-supplement", icon: <FlaskConical size={15} aria-hidden="true" /> },
  condition: { label: "Condition", className: "type-condition", icon: <ClipboardPlus size={15} aria-hidden="true" /> },
  symptom: { label: "Symptom", className: "type-symptom", icon: <Activity size={15} aria-hidden="true" /> },
  procedure: { label: "Procedure", className: "type-procedure", icon: <Database size={15} aria-hidden="true" /> },
};

const suggestions = ["Adderall", "headache", "vitamin D", "ibuprofen", "depression", "MRI scan", "metformin", "nausea"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    searchMockData(debouncedQuery, filter, 20).then((res) => {
      if (cancelled) return;
      setResults(res);
      setSearched(true);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, filter]);

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setDebouncedQuery(val), 400);
  };

  const handleSuggestion = (suggestion: string) => {
    setQuery(suggestion);
    setDebouncedQuery(suggestion);
  };

  return (
    <div className="page search-page">
      <Navbar />
      <main id="main-content">
        <section className="search-hero">
          <MedicalMotion />
          <div className="section-shell search-shell">
            <div>
              <p className="eyebrow">FDA, NIH, Health.gov, and NLM</p>
              <h1 className="page-title">Search the treatment database.</h1>
              <p className="page-copy">
                Find drugs, supplements, conditions, symptoms, and procedures
                with official source links kept close to each result.
              </p>
            </div>

            <form className="search-form" role="search" onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="medical-search" className="search-label">
                Search medical information
              </label>
              <div className="search-input-wrap">
                <SearchIcon size={22} aria-hidden="true" />
                <input
                  id="medical-search"
                  type="search"
                  placeholder='Try "aspirin", "headache", or "MRI scan"'
                  value={query}
                  onChange={handleInput}
                  autoFocus
                />
                {loading && <Loader2 className="loading-icon" size={22} aria-label="Loading results" />}
              </div>

              <div className="filter-group" aria-label="Filter search results">
                {(["all", "drug", "condition"] as Filter[]).map((filterOption) => (
                  <button
                    key={filterOption}
                    type="button"
                    className={filter === filterOption ? "active" : ""}
                    onClick={() => setFilter(filterOption)}
                    aria-pressed={filter === filterOption}
                  >
                    {filterOption === "all"
                      ? "All"
                      : filterOption === "drug"
                        ? "Drugs & supplements"
                        : "Conditions & procedures"}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </section>

        <section className="results-section" aria-live="polite">
          <div className="section-shell">
            {!searched && !loading && (
              <div className="empty-state surface-card">
                <Database size={34} aria-hidden="true" />
                <h2>Start with a term, brand name, symptom, or procedure.</h2>
                <p>Live results are pulled from FDA OpenFDA, NIH MedlinePlus, Health.gov, and NLM RxNav.</p>
                <div className="suggestion-list" aria-label="Suggested searches">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => handleSuggestion(suggestion)}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searched && !loading && results.length === 0 && (
              <div className="empty-state surface-card">
                <SearchIcon size={34} aria-hidden="true" />
                <h2>No results for “{debouncedQuery}”</h2>
                <p>Try a generic name, alternate spelling, or a broader condition.</p>
              </div>
            )}

            {results.length > 0 && (
              <div>
                <div className="results-topline">
                  <p>
                    {results.length} result{results.length !== 1 ? "s" : ""} for <strong>{debouncedQuery}</strong>
                  </p>
                  <span>Educational information only</span>
                </div>
                <div className="results-grid">
                  {results.map((result) => {
                    const cfg = TYPE_CONFIG[result.type] ?? TYPE_CONFIG.drug;
                    return (
                      <Link
                        key={result.id}
                        href={`/treatment/${encodeURIComponent(result.name)}?type=${result.type === "drug" || result.type === "supplement" ? "drug" : "condition"}`}
                        className="result-card surface-card"
                      >
                        <div className="result-card-header">
                          <span className={`type-badge ${cfg.className}`}>
                            {cfg.icon}
                            {cfg.label}
                          </span>
                          <span className="result-source">{result.source}</span>
                        </div>
                        <h2>{titleCase(result.name)}</h2>
                        {result.genericName && <p className="generic-name">Generic: {titleCase(result.genericName)}</p>}
                        <p className="result-summary">
                          {result.summary || `Open the full result from ${result.source}.`}
                        </p>
                        <span className="result-link">View details</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />

      <style>{`
        .search-hero {
          position: relative;
          overflow: hidden;
          background:
            linear-gradient(120deg, rgba(16, 44, 47, 0.95), rgba(25, 87, 84, 0.88)),
            url("https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=1800&q=80");
          background-position: center;
          background-size: cover;
          color: #fff;
          padding: 5rem 0 3.5rem;
        }

        .search-shell {
          display: grid;
          grid-template-columns: minmax(0, 0.82fr) minmax(340px, 1fr);
          gap: 3rem;
          align-items: end;
        }

        .search-form {
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.92);
          padding: 1rem;
          color: #102c2f;
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.22);
        }

        .search-label {
          display: block;
          margin-bottom: 0.55rem;
          color: #415b5d;
          font-size: 0.85rem;
          font-weight: 800;
        }

        .search-input-wrap {
          display: grid;
          grid-template-columns: 24px 1fr 24px;
          align-items: center;
          gap: 0.75rem;
          border: 1px solid rgba(16, 44, 47, 0.16);
          border-radius: 8px;
          background: #fff;
          padding: 0.9rem 1rem;
        }

        .search-input-wrap input {
          min-width: 0;
          border: 0;
          outline: 0;
          color: #102c2f;
          font-size: 1rem;
          background: transparent;
        }

        .search-input-wrap:focus-within {
          outline: 3px solid rgba(191, 91, 57, 0.24);
          border-color: #bf5b39;
        }

        .loading-icon {
          color: #bf5b39;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .filter-group {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 0.9rem;
        }

        .filter-group button,
        .suggestion-list button {
          border: 1px solid rgba(16, 44, 47, 0.14);
          border-radius: 999px;
          background: #f7f4ed;
          color: #415b5d;
          padding: 0.58rem 0.82rem;
          font-weight: 800;
        }

        .filter-group button.active,
        .filter-group button:hover,
        .suggestion-list button:hover {
          background: #102c2f;
          color: #fff;
        }

        .results-section {
          padding: 3rem 0 5rem;
        }

        .empty-state {
          display: grid;
          justify-items: center;
          text-align: center;
          padding: 3rem 1.5rem;
        }

        .empty-state svg {
          color: #195754;
        }

        .empty-state h2 {
          max-width: 560px;
          margin: 1rem 0 0.5rem;
          font-size: clamp(1.5rem, 3vw, 2.1rem);
        }

        .empty-state p {
          max-width: 620px;
          margin: 0;
          color: #536769;
          line-height: 1.7;
        }

        .suggestion-list {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 1.5rem;
        }

        .results-topline {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1rem;
          color: #536769;
        }

        .results-topline p {
          margin: 0;
        }

        .results-topline span {
          font-size: 0.86rem;
          font-weight: 800;
        }

        .results-grid {
          display: grid;
          gap: 0.9rem;
        }

        .result-card {
          display: block;
          padding: 1.25rem;
          color: #102c2f;
          text-decoration: none;
          transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
        }

        .result-card:hover,
        .result-card:focus-visible {
          border-color: #195754;
          transform: translateY(-2px);
          box-shadow: 0 22px 60px rgba(16, 44, 47, 0.12);
        }

        .result-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 0.9rem;
        }

        .type-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          border-radius: 999px;
          padding: 0.35rem 0.65rem;
          font-size: 0.78rem;
          font-weight: 900;
        }

        .type-drug { background: #e7f0f5; color: #25536f; }
        .type-supplement { background: #e7f2e9; color: #2f6745; }
        .type-condition { background: #f4e9e3; color: #935238; }
        .type-symptom { background: #f8edd6; color: #8d6424; }
        .type-procedure { background: #e6eeee; color: #195754; }

        .result-source {
          color: #6b7c7d;
          font-size: 0.78rem;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .result-card h2 {
          margin: 0;
          font-size: clamp(1.25rem, 2vw, 1.7rem);
        }

        .generic-name,
        .result-summary {
          color: #536769;
          line-height: 1.65;
        }

        .generic-name {
          margin: 0.25rem 0 0.55rem;
          font-size: 0.93rem;
        }

        .result-summary {
          margin: 0;
        }

        .result-link {
          display: inline-block;
          margin-top: 1rem;
          color: #bf5b39;
          font-weight: 900;
        }

        @media (max-width: 860px) {
          .search-shell {
            grid-template-columns: 1fr;
          }

          .results-topline {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

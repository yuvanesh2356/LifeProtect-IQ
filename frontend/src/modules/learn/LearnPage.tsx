import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Globe, HelpCircle, Search } from "lucide-react";
import { api } from "../../services/api";
import type { LearnContent } from "../../types/api";
import { DisclaimerBanner, ErrorState, LoadingState } from "../../components/StateFeedback";

export function LearnPage() {
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [content, setContent] = useState<LearnContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const loadContent = useCallback(async (selectedLang: "en" | "ta") => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getLearnContent(selectedLang);
      setContent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load learning content");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent(lang);
  }, [lang, loadContent]);

  const filteredTerms = useMemo(() => {
    if (!content) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return content.terms;
    return content.terms.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        t.example.toLowerCase().includes(q)
    );
  }, [content, searchQuery]);

  if (loading) return <LoadingState label="Loading Life Insurance Awareness guide..." />;
  if (error || !content) {
    return <ErrorState message={error || "Content unavailable"} onRetry={() => loadContent(lang)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header + Language Toggle */}
      <div className="card-surface flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
            Module 1 · Life Insurance Awareness
          </span>
          <h1 className="mt-1 text-2xl font-bold text-navy">Learn the Fundamentals</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Clear, neutral explanations of how life insurance works, key policy terms, and plan categories.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#DAD6CC] bg-[#F8F6F0] p-1">
          <Globe className="ml-2 h-4 w-4 text-ink-secondary" />
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              lang === "en" ? "bg-navy text-white" : "text-navy hover:bg-white"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("ta")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              lang === "ta" ? "bg-navy text-white" : "text-navy hover:bg-white"
            }`}
          >
            தமிழ் (Tamil)
          </button>
        </div>
      </div>

      <DisclaimerBanner text={content.disclaimer} />

      {/* A. Life Insurance Basics */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-teal" />
          <h2 className="text-lg font-bold text-navy">Life Insurance Basics</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {content.basics.map((item) => (
            <article key={item.id} className="card-surface p-5">
              <h3 className="text-base font-bold text-navy">{item.title}</h3>
              <p className="mt-1 text-sm font-medium text-teal-dark">{item.summary}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">{item.details}</p>
              <div className="mt-3 rounded-xl bg-[#F8F6F0] p-3 text-xs leading-relaxed text-ink">
                {item.example}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* B. Important Policy Terms (Searchable Glossary) */}
      <section className="card-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy">Important Policy Terms Glossary</h2>
            <p className="text-xs text-ink-secondary">
              Search 10 essential terms every policyholder should know
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-secondary" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search terms (e.g., Grace Period)..."
              className="input-field pl-9"
            />
          </div>
        </div>

        {filteredTerms.length === 0 ? (
          <p className="mt-6 text-center text-sm text-ink-secondary">
            No glossary terms matched "{searchQuery}". Try another keyword.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredTerms.map((term) => (
              <div key={term.term} className="rounded-xl border border-[#E6E3DA] bg-[#FCFBF8] p-4">
                <h3 className="text-sm font-bold text-navy">{term.term}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{term.definition}</p>
                <p className="mt-2 text-xs font-medium text-teal-dark">{term.example}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* C. Types of Life Insurance */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-navy">Types of Life Insurance Categories</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {content.types.map((t) => (
            <div key={t.name} className="card-surface flex flex-col justify-between p-5">
              <div>
                <span className="inline-block rounded-full bg-teal-light px-2.5 py-0.5 text-[11px] font-semibold text-teal-dark">
                  {t.focus}
                </span>
                <h3 className="mt-2.5 text-base font-bold text-navy">{t.name}</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{t.description}</p>
              </div>
              <p className="mt-4 border-t border-[#EFECE4] pt-3 text-xs font-medium text-navy">
                Typical use: <span className="font-normal text-ink-secondary">{t.best_for}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* D. Interactive FAQs */}
      <section className="card-surface p-6">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-teal" />
          <h2 className="text-lg font-bold text-navy">Frequently Asked Questions</h2>
        </div>
        <div className="mt-4 space-y-2.5">
          {content.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question} className="rounded-xl border border-[#E6E3DA]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-navy"
                >
                  <span>{faq.question}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-ink-secondary" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-ink-secondary" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-[#EFECE4] bg-[#FAF8F3] px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

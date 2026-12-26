import { useCallback, useEffect, useState } from "react";
import { Check, Compass, PhoneCall, X } from "lucide-react";
import { api } from "../../services/api";
import { useDemo } from "../../context/DemoContext";
import type { DiscoverRequest, ProductCategory } from "../../types/api";
import { formatINRCompact } from "../../utils/format";
import { StatusBadge } from "../../components/StatusBadge";
import { DisclaimerBanner, ErrorState, LoadingState } from "../../components/StateFeedback";

export function DiscoverPage() {
  const { showToast } = useDemo();
  const [form, setForm] = useState<DiscoverRequest>({
    estimated_protection_gap: 12900000,
    age: 32,
    budget_range: "medium",
    dependents_count: 2,
    primary_goal: "family_protection",
    preferred_category: "all",
  });
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [disclaimer, setDisclaimer] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [advisorModalOpen, setAdvisorModalOpen] = useState(false);
  const [advisorNote, setAdvisorNote] = useState("");

  const runDiscovery = useCallback(async (payload: DiscoverRequest) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.discoverCategories(payload);
      setCategories(res.categories);
      setDisclaimer(res.disclaimer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      let initial = { ...form };
      try {
        const latest = await api.getLatestAssessment();
        if (latest) {
          initial = {
            ...initial,
            estimated_protection_gap: latest.estimated_protection_gap,
            age: latest.age,
            dependents_count: latest.dependents_count,
          };
          setForm(initial);
        }
      } catch {
        // fallback to default values
      }
      runDiscovery(initial);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const comparedItems = categories.filter((c) => compareIds.includes(c.id));

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
            Module 3 · Smart Policy Discovery
          </span>
          <h1 className="mt-1 text-2xl font-bold text-navy">Explore Product Categories</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Educational overview of illustrative life insurance categories based on your protection
            profile.
          </p>
        </div>
        <button type="button" onClick={() => setAdvisorModalOpen(true)} className="btn-primary">
          <PhoneCall className="h-4 w-4" />
          Talk to Authorised Advisor
        </button>
      </div>

      {disclaimer && <DisclaimerBanner text={disclaimer} />}

      {/* Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runDiscovery(form);
        }}
        className="card-surface grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div>
          <label className="mb-1 block text-xs font-medium text-navy">Protection Gap (₹)</label>
          <input
            type="number"
            min={0}
            className="input-field"
            value={form.estimated_protection_gap}
            onChange={(e) =>
              setForm({ ...form, estimated_protection_gap: Number(e.target.value) })
            }
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy">Age</label>
          <input
            type="number"
            min={18}
            max={80}
            className="input-field"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy">Budget Range</label>
          <select
            className="input-field"
            value={form.budget_range}
            onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
          >
            <option value="low">Value / Essential</option>
            <option value="medium">Balanced</option>
            <option value="high">Comprehensive</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy">Primary Goal</label>
          <select
            className="input-field"
            value={form.primary_goal}
            onChange={(e) => setForm({ ...form, primary_goal: e.target.value })}
          >
            <option value="family_protection">Family Protection</option>
            <option value="child_education">Child Education</option>
            <option value="disciplined_savings">Disciplined Savings</option>
            <option value="wealth_creation">Long-Term Wealth</option>
            <option value="retirement">Retirement Income</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-navy">Category Filter</label>
          <select
            className="input-field"
            value={form.preferred_category}
            onChange={(e) => setForm({ ...form, preferred_category: e.target.value })}
          >
            <option value="all">All Categories</option>
            <option value="term">Pure Term</option>
            <option value="savings">Savings & Endowment</option>
            <option value="ulip">ULIPs</option>
            <option value="retirement">Retirement / Annuity</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-teal w-full">
            <Compass className="h-4 w-4" />
            Update Matches
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState label="Matching illustrative product categories..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => runDiscovery(form)} />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {categories.map((cat) => {
            const isSelected = compareIds.includes(cat.id);
            return (
              <article key={cat.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-navy">{cat.name}</h2>
                    <StatusBadge status={cat.suitability_match} size="sm" />
                  </div>
                  <p className="mt-1 text-xs font-medium text-teal-dark">{cat.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {cat.illustrative_purpose}
                  </p>

                  <div className="mt-4 rounded-xl bg-[#F8F6F0] p-3.5">
                    <p className="text-xs font-semibold text-navy">Why this may be relevant</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {cat.why_relevant}
                    </p>
                  </div>

                  <p className="mt-3 text-xs text-ink-secondary">
                    <strong className="text-navy">Affordability note:</strong>{" "}
                    {cat.affordability_note}
                  </p>

                  <ul className="mt-3 space-y-1.5 text-xs text-ink-secondary">
                    {cat.key_features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
                  <button
                    type="button"
                    onClick={() => toggleCompare(cat.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? "bg-navy text-white"
                        : "border border-[#DAD6CC] text-navy hover:bg-[#F5F2EA]"
                    }`}
                  >
                    {isSelected ? "Added to Compare" : "Compare Category"}
                  </button>
                  <span className="text-[11px] text-ink-secondary">
                    Gap context: {formatINRCompact(form.estimated_protection_gap)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Comparison Interface */}
      {comparedItems.length > 0 && (
        <section className="card-surface overflow-x-auto p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">
              Side-by-Side Category Comparison ({comparedItems.length})
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-medium text-ink-secondary hover:text-navy"
            >
              Clear comparison
            </button>
          </div>
          <table className="mt-4 w-full min-w-[600px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#EFECE4] text-ink-secondary">
                <th className="py-2.5 pr-4 font-semibold">Dimension</th>
                {comparedItems.map((item) => (
                  <th key={item.id} className="py-2.5 pr-4 font-bold text-navy">
                    {item.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              <tr>
                <td className="py-3 pr-4 font-medium text-navy">Suitability Signal</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 pr-4">
                    {item.suitability_match}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-navy">Affordability</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 pr-4 text-ink-secondary">
                    {item.affordability_note}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-navy">Key Considerations</td>
                {comparedItems.map((item) => (
                  <td key={item.id} className="py-3 pr-4 text-ink-secondary">
                    {item.considerations.join(" • ")}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* Authorised Advisor Contact Modal */}
      {advisorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">Request Authorised Advisor Callback</h3>
              <button
                type="button"
                onClick={() => setAdvisorModalOpen(false)}
                className="rounded-lg p-1 text-ink-secondary hover:bg-[#F5F2EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Prototype Demo: Submitting this form simulates scheduling a callback with an authorised
              SBI Life advisor to validate product suitability and official policy terms.
            </p>
            <textarea
              rows={3}
              value={advisorNote}
              onChange={(e) => setAdvisorNote(e.target.value)}
              placeholder="Optional: Share your preferred time or questions..."
              className="input-field mt-4"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdvisorModalOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdvisorModalOpen(false);
                  setAdvisorNote("");
                  showToast("Demo advisor callback request logged.");
                }}
                className="btn-primary"
              >
                Submit Callback Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

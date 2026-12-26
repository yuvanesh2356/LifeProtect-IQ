import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, FileText } from "lucide-react";
import { api } from "../services/api";
import { useDemo } from "../context/DemoContext";
import type { PolicyDetailWithRisk } from "../types/api";
import { formatINR, formatINRCompact } from "../utils/format";
import { StatusBadge } from "../components/StatusBadge";
import { DisclaimerBanner, ErrorState, LoadingState } from "../components/StateFeedback";

export function PoliciesPage() {
  const { user, switchScenario } = useDemo();
  const [policies, setPolicies] = useState<PolicyDetailWithRisk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPolicies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await api.getPolicies();
      setPolicies(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load policies");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies, user?.consent_payment_difficulty]);

  if (loading) return <LoadingState label="Loading synthetic sample policies..." />;
  if (error) return <ErrorState message={error} onRetry={loadPolicies} />;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
          Synthetic Policy Portfolio
        </span>
        <h1 className="mt-1 text-2xl font-bold text-navy">My Sample Policies</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Select any synthetic policy scenario to inspect its payment history, upcoming reminders,
          or set it as the active demo scenario.
        </p>
      </div>

      <DisclaimerBanner text="DEMO MODE – SYNTHETIC DATA: These policies are illustrative prototype records created to demonstrate PolicyPulse across Healthy, Needs Attention, and High Continuity Risk scenarios." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {policies.map(({ policy, risk }) => {
          const isActive = user?.active_scenario_key === policy.scenario_key;
          return (
            <div
              key={policy.id}
              className={`card-surface flex flex-col justify-between p-6 ${
                isActive ? "ring-2 ring-teal" : ""
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold">
                    {policy.scenario_label}
                  </span>
                  <StatusBadge status={risk.risk_category} size="sm" />
                </div>

                <h2 className="mt-2 flex items-center gap-2 text-base font-bold text-navy">
                  <FileText className="h-4 w-4 text-teal" />
                  {policy.policy_ref}
                </h2>
                <p className="mt-0.5 text-xs text-ink-secondary">{policy.policy_category}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#F8F6F0] p-3.5 text-xs">
                  <div>
                    <p className="text-ink-secondary">Cover</p>
                    <p className="mt-0.5 font-bold text-navy">
                      {formatINRCompact(policy.coverage_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-secondary">Premium</p>
                    <p className="mt-0.5 font-bold text-navy">
                      {formatINR(policy.premium_amount)} ({policy.payment_frequency})
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-secondary">Next Due</p>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-navy">
                      <Calendar className="h-3 w-3 text-teal" />
                      {policy.next_due_date}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-secondary">Risk Score</p>
                    <p className="mt-0.5 font-bold text-navy">
                      {risk.risk_score} / {risk.max_score}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ink-secondary">{policy.summary}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE4] pt-4">
                <Link to={`/policies/${policy.id}`} className="btn-secondary text-xs">
                  View Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => switchScenario(policy.scenario_key)}
                  disabled={isActive}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                    isActive
                      ? "bg-teal-light text-teal-dark"
                      : "bg-navy text-white hover:bg-[#1F3059]"
                  }`}
                >
                  {isActive ? "Active Demo Scenario" : "Activate Scenario"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

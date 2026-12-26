import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FileText,
  LifeBuoy,
  ShieldCheck,
} from "lucide-react";
import { api } from "../services/api";
import { useDemo } from "../context/DemoContext";
import type { DashboardSummary } from "../types/api";
import { formatDateTime, formatINRCompact } from "../utils/format";
import { StatusBadge } from "../components/StatusBadge";
import { DisclaimerBanner, ErrorState, LoadingState } from "../components/StateFeedback";

export function OverviewPage() {
  const { user } = useDemo();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, user?.active_scenario_key, user?.consent_payment_difficulty]);

  if (loading) return <LoadingState label="Loading LifeProtect IQ overview..." />;
  if (error || !data) return <ErrorState message={error || "No data"} onRetry={loadDashboard} />;

  const assessment = data.latest_assessment;
  const activePolicy = data.active_policy;
  const risk = data.active_policy_risk;

  const moduleCards = [
    {
      title: "Learn",
      subtitle: "Life Insurance Awareness",
      description: "Understand core concepts, 10 key policy terms, and plan types in English or Tamil.",
      to: "/learn",
      icon: BookOpen,
      accent: "bg-teal-light text-teal-dark",
    },
    {
      title: "Assess",
      subtitle: "Protection Gap Intelligence",
      description: "Estimate your family's illustrative protection need and identify coverage gaps.",
      to: "/assess",
      icon: Calculator,
      accent: "bg-[#EEF1F7] text-navy",
    },
    {
      title: "Discover",
      subtitle: "Smart Policy Discovery",
      description: "Explore illustrative life insurance categories aligned with your goals and budget.",
      to: "/discover",
      icon: Compass,
      accent: "bg-gold-light text-[#8B6B1E]",
    },
    {
      title: "PolicyPulse",
      subtitle: "Flagship Continuity Innovation",
      description: "Transparent continuity signals, consent controls, and customer-chosen assistance.",
      to: "/policypulse",
      icon: Activity,
      accent: "bg-navy text-white",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="card-surface p-6 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-light px-3 py-1 text-xs font-semibold text-teal-dark">
              <ShieldCheck className="h-3.5 w-3.5" />
              LEARN → ASSESS → DISCOVER → PROTECT
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              Welcome back, {data.user.full_name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
              Your integrated life insurance intelligence workspace. Review your illustrative protection
              gap, explore product categories, and monitor policy continuity with PolicyPulse.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/assess" className="btn-primary">
              <Calculator className="h-4 w-4" />
              Calculate My Protection Gap
            </Link>
            <Link to="/policypulse" className="btn-teal">
              <Activity className="h-4 w-4" />
              Check Policy Health
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Estimated Protection Need
          </p>
          <p className="mt-2 text-2xl font-bold text-navy">
            {assessment ? formatINRCompact(assessment.estimated_protection_need) : "Not Assessed"}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">Illustrative family security target</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Existing Coverage
          </p>
          <p className="mt-2 text-2xl font-bold text-teal-dark">
            {assessment ? formatINRCompact(assessment.existing_coverage) : "₹0"}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">Current active cover entered</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Protection Gap
          </p>
          <p className="mt-2 text-2xl font-bold text-[#B83B2A]">
            {assessment ? formatINRCompact(assessment.estimated_protection_gap) : "Not Assessed"}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">Educational estimate only</p>
        </div>
        <div className="card-surface p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary">
            Active Sample Policies
          </p>
          <p className="mt-2 text-2xl font-bold text-navy">{data.total_policies_count}</p>
          <p className="mt-1 text-xs text-ink-secondary">3 selectable demo scenarios</p>
        </div>
      </section>

      {/* PolicyPulse Highlight + Quick Actions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-gold">
                Flagship Innovation · PolicyPulse
              </span>
              <h2 className="mt-1 text-lg font-bold text-navy">
                Policy Continuity Status ({activePolicy?.scenario_label})
              </h2>
            </div>
            {risk && <StatusBadge status={risk.risk_category} />}
          </div>

          {activePolicy && risk ? (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8F6F0] p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-ink-secondary">Synthetic Reference</p>
                  <p className="mt-0.5 text-sm font-semibold text-navy">{activePolicy.policy_ref}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-secondary">Coverage Amount</p>
                  <p className="mt-0.5 text-sm font-semibold text-navy">
                    {formatINRCompact(activePolicy.coverage_amount)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-secondary">Illustrative Risk Score</p>
                  <p className="mt-0.5 text-sm font-semibold text-navy">
                    {risk.risk_score} / {risk.max_score}
                  </p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {risk.plain_language_explanation}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/policypulse" className="btn-primary">
                  Open PolicyPulse Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to={`/policies/${activePolicy.id}`} className="btn-secondary">
                  <FileText className="h-4 w-4" />
                  View Payment History
                </Link>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-secondary">No sample policy selected.</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-navy">Quick Actions</h2>
          <p className="mt-1 text-xs text-ink-secondary">Jump directly to key customer journeys</p>
          <div className="mt-4 space-y-2.5">
            <Link
              to="/assess"
              className="flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-3 text-sm font-medium text-navy transition-colors hover:bg-[#F8F6F0]"
            >
              <span className="flex items-center gap-2.5">
                <Calculator className="h-4 w-4 text-teal" />
                Calculate My Protection Gap
              </span>
              <ArrowRight className="h-4 w-4 text-ink-secondary" />
            </Link>
            <Link
              to="/learn"
              className="flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-3 text-sm font-medium text-navy transition-colors hover:bg-[#F8F6F0]"
            >
              <span className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-teal" />
                Explore Life Insurance
              </span>
              <ArrowRight className="h-4 w-4 text-ink-secondary" />
            </Link>
            <Link
              to="/policypulse"
              className="flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-3 text-sm font-medium text-navy transition-colors hover:bg-[#F8F6F0]"
            >
              <span className="flex items-center gap-2.5">
                <Activity className="h-4 w-4 text-teal" />
                Check Policy Health
              </span>
              <ArrowRight className="h-4 w-4 text-ink-secondary" />
            </Link>
            <Link
              to="/policypulse#assistance"
              className="flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-3 text-sm font-medium text-navy transition-colors hover:bg-[#F8F6F0]"
            >
              <span className="flex items-center gap-2.5">
                <LifeBuoy className="h-4 w-4 text-teal" />
                Get Assistance
              </span>
              <ArrowRight className="h-4 w-4 text-ink-secondary" />
            </Link>
          </div>
        </div>
      </section>

      {/* Four Module Cards */}
      <section>
        <h2 className="mb-3 text-base font-bold text-navy">Platform Modules</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {moduleCards.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                to={mod.to}
                className="card-surface group flex flex-col justify-between p-5 transition-all hover:border-teal/50"
              >
                <div>
                  <div className={`inline-flex rounded-xl p-2.5 ${mod.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-navy">{mod.title}</h3>
                  <p className="text-xs font-medium text-teal-dark">{mod.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    {mod.description}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-navy group-hover:text-teal">
                  Open {mod.title} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="card-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy">Recent Synthetic Activity</h2>
          <span className="text-xs text-ink-secondary">Persisted in local SQLite</span>
        </div>
        <div className="mt-4 divide-y divide-[#EFECE4]">
          {data.recent_activities.map((act) => (
            <div key={act.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-navy">{act.title}</p>
                <p className="text-xs text-ink-secondary">{act.description}</p>
              </div>
              <span className="text-xs text-ink-secondary">{formatDateTime(act.created_at)}</span>
            </div>
          ))}
        </div>
      </section>

      <DisclaimerBanner text="Prototype Notice: LifeProtect IQ uses synthetic data and illustrative rules for IdeationX 3.0. It is not connected to live SBI Life systems and does not constitute financial or underwriting advice." />
    </div>
  );
}

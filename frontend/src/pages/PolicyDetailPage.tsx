import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bell, Calendar } from "lucide-react";
import { api } from "../services/api";
import type { PolicyDetailWithRisk } from "../types/api";
import { formatINR, formatINRCompact } from "../utils/format";
import { StatusBadge } from "../components/StatusBadge";
import { ErrorState, LoadingState } from "../components/StateFeedback";

export function PolicyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<PolicyDetailWithRisk | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPolicyDetail(Number(id));
      setDetail(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load policy detail");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) return <LoadingState label="Loading policy details..." />;
  if (error || !detail) return <ErrorState message={error || "Not found"} onRetry={loadDetail} />;

  const { policy, risk } = detail;

  return (
    <div className="space-y-6">
      <Link
        to="/policies"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-teal"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Sample Policies
      </Link>

      <div className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-gold">
              {policy.scenario_label}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-navy">{policy.policy_ref}</h1>
            <p className="text-sm text-ink-secondary">{policy.policy_category}</p>
          </div>
          <StatusBadge status={risk.risk_category} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl bg-[#F8F6F0] p-4">
            <p className="text-xs text-ink-secondary">Coverage Amount</p>
            <p className="mt-1 text-lg font-bold text-navy">
              {formatINRCompact(policy.coverage_amount)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-4">
            <p className="text-xs text-ink-secondary">Premium</p>
            <p className="mt-1 text-lg font-bold text-navy">{formatINR(policy.premium_amount)}</p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-4">
            <p className="text-xs text-ink-secondary">Policy / PPT Term</p>
            <p className="mt-1 text-lg font-bold text-navy">
              {policy.policy_term_years} / {policy.premium_payment_term_years} yrs
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-4">
            <p className="text-xs text-ink-secondary">Grace Period</p>
            <p className="mt-1 text-lg font-bold text-navy">{policy.grace_period_days} days</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Payment History Table */}
        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-navy">Premium Payment History</h2>
          <div className="mt-4 divide-y divide-[#EFECE4]">
            {policy.payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-navy">Due: {p.due_date}</p>
                  <p className="text-xs text-ink-secondary">
                    {p.paid_date ? `Paid on ${p.paid_date}` : "Not yet paid"} ·{" "}
                    {formatINR(p.amount)}
                  </p>
                </div>
                <StatusBadge status={p.status} size="sm" />
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Reminders & Risk Summary */}
        <div className="card-surface space-y-4 p-6">
          <h2 className="text-base font-bold text-navy">Upcoming Reminder &amp; Continuity</h2>
          <div className="flex items-start gap-3 rounded-xl bg-[#F8F6F0] p-4 text-xs">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
            <div>
              <p className="font-semibold text-navy">Next Scheduled Due Date: {policy.next_due_date}</p>
              <p className="mt-1 text-ink-secondary">
                {policy.days_past_due > 0
                  ? `Currently ${policy.days_past_due} days past due within the ${policy.grace_period_days}-day illustrative grace window.`
                  : `Due in ${policy.days_until_due} day(s).`}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-teal-light/50 p-4 text-xs">
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-teal-dark" />
            <div>
              <p className="font-semibold text-navy">PolicyPulse Explanation</p>
              <p className="mt-1 text-ink-secondary">{risk.plain_language_explanation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BellRing,
  BookOpenCheck,
  CheckCircle2,
  FileWarning,
  HelpCircle,
  Lock,
  PhoneCall,
  ShieldAlert,
  Sliders,
} from "lucide-react";
import { api } from "../../services/api";
import { useDemo } from "../../context/DemoContext";
import type { AssistanceRequest, PolicyDetailWithRisk } from "../../types/api";
import { formatDateTime, formatINR, formatINRCompact } from "../../utils/format";
import { StatusBadge } from "../../components/StatusBadge";
import { DisclaimerBanner, ErrorState, LoadingState } from "../../components/StateFeedback";

const ASSISTANCE_OPTIONS = [
  {
    id: "Get a premium payment reminder",
    title: "Get a Premium Payment Reminder",
    desc: "Schedule a timely reminder via your preferred notification channel before the due date.",
    icon: BellRing,
  },
  {
    id: "View policy servicing guidance",
    title: "View Policy Servicing Guidance",
    desc: "Understand how payment mode changes or servicing requests work (subject to policy terms).",
    icon: Sliders,
  },
  {
    id: "Talk to an authorised advisor",
    title: "Talk to an Authorised Advisor",
    desc: "Request a callback from an authorised advisor to review your continuity options.",
    icon: PhoneCall,
  },
  {
    id: "Explore available assistance options",
    title: "Explore Available Assistance Options",
    desc: "Check illustrative flexibility options—subject strictly to policy terms and insurer approval.",
    icon: HelpCircle,
  },
  {
    id: "View policy terms and grace-period information",
    title: "View Policy Terms & Grace-Period Info",
    desc: "Review how the illustrative grace window and revival provisions apply.",
    icon: BookOpenCheck,
  },
];

const SCENARIO_BUTTONS = [
  { key: "scenario_a", title: "Scenario A", subtitle: "Healthy Policy" },
  { key: "scenario_b", title: "Scenario B", subtitle: "Needs Attention" },
  { key: "scenario_c", title: "Scenario C", subtitle: "High Continuity Risk" },
] as const;

export function PolicyPulsePage() {
  const { user, refreshUser, switchScenario, switchingScenario, showToast } = useDemo();
  const [data, setData] = useState<PolicyDetailWithRisk | null>(null);
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingConsent, setUpdatingConsent] = useState(false);
  const [submittingAssistance, setSubmittingAssistance] = useState<string | null>(null);
  const [selectedGuide, setSelectedGuide] = useState<string | null>(null);

  const loadPolicyPulse = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [active, assistList] = await Promise.all([
        api.getActivePolicyPulse(),
        api.listAssistanceRequests(),
      ]);
      setData(active);
      setRequests(assistList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PolicyPulse");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicyPulse();
  }, [loadPolicyPulse, user?.active_scenario_key]);

  const handleConsentToggle = async (nextConsent: boolean, nextDifficultyFlag?: boolean) => {
    setUpdatingConsent(true);
    try {
      const updated = await api.updateConsent(nextConsent, nextDifficultyFlag);
      setData(updated);
      await refreshUser();
      showToast(
        nextConsent
          ? "Consent enabled and saved."
          : "Consent withdrawn; voluntary difficulty signal cleared."
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update consent", "error");
    } finally {
      setUpdatingConsent(false);
    }
  };

  const handleAssistanceSelect = async (requestType: string) => {
    if (!data) return;
    setSubmittingAssistance(requestType);
    setSelectedGuide(requestType);
    try {
      const created = await api.createAssistanceRequest({
        policy_id: data.policy.id,
        request_type: requestType,
        notes: `Selected in ${data.policy.scenario_label}`,
      });
      setRequests((prev) => [created, ...prev]);
      showToast(`Assistance action recorded: ${requestType}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to submit request", "error");
    } finally {
      setSubmittingAssistance(null);
    }
  };

  if (loading) return <LoadingState label="Loading PolicyPulse continuity workspace..." />;
  if (error || !data) return <ErrorState message={error || "No policy data"} onRetry={loadPolicyPulse} />;

  const { policy, risk } = data;
  const consentEnabled = user?.consent_payment_difficulty ?? true;

  const scoreColor =
    risk.risk_score >= 55
      ? "bg-[#B83B2A]"
      : risk.risk_score >= 25
      ? "bg-gold"
      : "bg-teal";

  return (
    <div className="space-y-6">
      {/* Hero + Scenario Switcher */}
      <section className="card-surface p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">
              <Activity className="h-3.5 w-3.5 text-[#38C4B6]" />
              Flagship Innovation · PolicyPulse
            </div>
            <h1 className="mt-2.5 text-2xl font-bold text-navy">
              Customer-Facing Policy Continuity &amp; Control
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
              Transparent continuity awareness that explains why a warning appears, lets you manage
              consent, and puts you in control of your next action.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SCENARIO_BUTTONS.map((btn) => {
              const active = policy.scenario_key === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  disabled={switchingScenario}
                  onClick={() => switchScenario(btn.key)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? "border-navy bg-navy text-white"
                      : "border-[#DAD6CC] bg-[#FBF9F2] text-navy hover:bg-[#F3EFE4]"
                  }`}
                >
                  <p className="text-xs font-bold">{btn.title}</p>
                  <p className={`text-[11px] ${active ? "text-white/80" : "text-ink-secondary"}`}>
                    {btn.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <DisclaimerBanner text={risk.prototype_notice} />

      {/* A. Policy Health Dashboard */}
      <section className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              A. Policy Health Overview · {policy.scenario_label}
            </span>
            <h2 className="mt-1 text-lg font-bold text-navy">
              {policy.policy_ref} — {policy.policy_category}
            </h2>
          </div>
          <StatusBadge status={risk.risk_category} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Coverage Amount</p>
            <p className="mt-1 text-sm font-bold text-navy">
              {formatINRCompact(policy.coverage_amount)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Policy Status</p>
            <p className="mt-1 text-sm font-bold text-navy">{policy.status}</p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Next Due Date</p>
            <p className="mt-1 text-sm font-bold text-navy">{policy.next_due_date}</p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Premium</p>
            <p className="mt-1 text-sm font-bold text-navy">{formatINR(policy.premium_amount)}</p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Frequency</p>
            <p className="mt-1 text-sm font-bold text-navy">{policy.payment_frequency}</p>
          </div>
          <div className="rounded-xl bg-[#F8F6F0] p-3.5">
            <p className="text-[11px] text-ink-secondary">Grace Window</p>
            <p className="mt-1 text-sm font-bold text-navy">{policy.grace_period_days} Days</p>
          </div>
        </div>

        {/* Payment History */}
        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Recent Synthetic Payment History
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {policy.payments.map((pay) => (
              <div
                key={pay.id}
                className="flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-xs font-semibold text-navy">Due: {pay.due_date}</p>
                  <p className="text-[11px] text-ink-secondary">{formatINR(pay.amount)}</p>
                </div>
                <StatusBadge status={pay.status} size="sm" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* B. Transparent Risk Awareness & E. Consequence Awareness */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="card-surface p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                B. Transparent Risk Awareness
              </span>
              <h2 className="mt-1 text-lg font-bold text-navy">
                Explainable Continuity Score: {risk.risk_score} / {risk.max_score}
              </h2>
            </div>
            <StatusBadge status={risk.risk_category} />
          </div>

          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#EFECE4]">
            <div
              className={`h-full rounded-full transition-all ${scoreColor}`}
              style={{ width: `${Math.max(4, risk.risk_score)}%` }}
            />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink">
            {risk.plain_language_explanation}
          </p>

          <div className="mt-5 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Signals Contributing to This Score
            </h3>
            {risk.signals.map((sig) => (
              <div
                key={sig.code}
                className="rounded-xl border border-[#E6E3DA] bg-[#FCFBF8] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-navy">{sig.label}</span>
                  <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-bold text-navy">
                    +{sig.points} pts
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {sig.explanation}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-teal-light/60 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-teal-dark">
              Suggested Next Steps
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-navy">
              {risk.suggested_next_steps.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-dark" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* C. Customer Consent & Control + E. Consequence Awareness */}
        <div className="space-y-6 lg:col-span-5">
          <section className="card-surface p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-teal" />
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                C. Customer Consent &amp; Control
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold text-navy">
              Payment-Difficulty Sharing Preference
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Would you like to share additional payment-difficulty information to receive more
              personalised assistance?
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E6E3DA] bg-[#F8F6F0] p-3.5">
              <div>
                <p className="text-sm font-semibold text-navy">
                  Consent Status: {consentEnabled ? "ON" : "OFF"}
                </p>
                <p className="text-[11px] text-ink-secondary">
                  {consentEnabled
                    ? "You can withdraw consent at any time."
                    : "Voluntary difficulty signals are excluded."}
                </p>
              </div>
              <button
                type="button"
                disabled={updatingConsent}
                onClick={() => handleConsentToggle(!consentEnabled)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  consentEnabled
                    ? "bg-teal text-white hover:bg-teal-dark"
                    : "bg-[#DAD6CC] text-navy hover:bg-[#C8C3B8]"
                }`}
              >
                {consentEnabled ? "ON (Withdraw)" : "OFF (Enable)"}
              </button>
            </div>

            {consentEnabled && (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-[#E6E3DA] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-navy">
                    Indicate temporary payment difficulty
                  </p>
                  <p className="text-[11px] text-ink-secondary">
                    Simulated user-provided signal (+20 continuity awareness pts)
                  </p>
                </div>
                <button
                  type="button"
                  disabled={updatingConsent}
                  onClick={() =>
                    handleConsentToggle(true, !policy.customer_difficulty_flagged)
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    policy.customer_difficulty_flagged
                      ? "bg-gold text-white"
                      : "border border-[#DAD6CC] text-navy"
                  }`}
                >
                  {policy.customer_difficulty_flagged ? "Flagged" : "Not Flagged"}
                </button>
              </div>
            )}

            <div className="mt-4 space-y-1.5 text-[11px] leading-relaxed text-ink-secondary">
              <p>
                <strong className="text-navy">What is shared:</strong> Only your voluntary
                payment-difficulty flag and servicing preference.
              </p>
              <p>
                <strong className="text-navy">Privacy assurance:</strong> LifeProtect IQ never
                requests or stores bank credentials or financial account passwords.
              </p>
            </div>
          </section>

          {/* E. Policy Consequence Awareness */}
          <section className="card-surface border-[#E8DFC5] bg-[#FBF9F2] p-6">
            <div className="flex items-center gap-2">
              <FileWarning className="h-4 w-4 text-gold" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8B6B1E]">
                E. Policy Consequence Awareness
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold text-navy">
              Coverage Potentially at Risk: {formatINRCompact(risk.coverage_at_risk)}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {risk.consequence_awareness}
            </p>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
              <span className="text-ink-secondary">Current Policy Status</span>
              <span className="font-semibold text-navy">{policy.status}</span>
            </div>
          </section>
        </div>
      </div>

      {/* D. Customer-Chosen Assistance */}
      <section id="assistance" className="card-surface p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              D. Customer-Chosen Assistance
            </span>
            <h2 className="mt-1 text-lg font-bold text-navy">Choose How You Would Like Help</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-secondary">
            <ShieldAlert className="h-4 w-4 text-gold" />
            Any relief or flexibility is subject to policy terms &amp; insurer approval
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ASSISTANCE_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSubmitting = submittingAssistance === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAssistanceSelect(opt.id)}
                className="flex flex-col items-start rounded-2xl border border-[#E6E3DA] bg-[#FCFBF8] p-4 text-left transition-all hover:border-teal hover:bg-white"
              >
                <div className="rounded-xl bg-teal-light p-2 text-teal-dark">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-bold text-navy">{opt.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{opt.desc}</p>
                <span className="mt-3 text-xs font-semibold text-teal-dark">
                  {isSubmitting ? "Submitting..." : "Select Option →"}
                </span>
              </button>
            );
          })}
        </div>

        {selectedGuide && (
          <div className="mt-4 rounded-xl border border-teal/30 bg-teal-light/50 p-4 text-xs text-navy">
            <strong>Action Logged:</strong> &ldquo;{selectedGuide}&rdquo; has been recorded for{" "}
            {policy.policy_ref}. In a live integration, servicing options, grace-period timelines,
            or flexibility requests would be verified against official policy terms and insurer
            approval.
          </div>
        )}

        {requests.length > 0 && (
          <div className="mt-6 border-t border-[#EFECE4] pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Submitted Assistance Requests ({requests.length})
            </h3>
            <div className="mt-2.5 divide-y divide-[#EFECE4]">
              {requests.slice(0, 4).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-1 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="font-semibold text-navy">{req.request_type}</span>
                    {req.notes && (
                      <span className="ml-2 text-ink-secondary">({req.notes})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={req.status} size="sm" />
                    <span className="text-ink-secondary">{formatDateTime(req.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

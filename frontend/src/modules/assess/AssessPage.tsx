import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { ArrowRight, Calculator, RotateCcw } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../../services/api";
import { useDemo } from "../../context/DemoContext";
import type { ProtectionGapInput, ProtectionGapResult } from "../../types/api";
import { formatINR, formatINRCompact } from "../../utils/format";
import { DisclaimerBanner, ErrorState, LoadingState } from "../../components/StateFeedback";

export function AssessPage() {
  const { showToast } = useDemo();
  const [result, setResult] = useState<ProtectionGapResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProtectionGapInput>({
    defaultValues: {
      annual_income: 1200000,
      age: 32,
      dependents_count: 2,
      income_replacement_years: 12,
      outstanding_loans: 1500000,
      education_needs: 1000000,
      existing_coverage: 3500000,
      other_resources: 500000,
    },
  });

  useEffect(() => {
    (async () => {
      try {
        const latest = await api.getLatestAssessment();
        if (latest) {
          setResult(latest);
          reset({
            annual_income: latest.annual_income,
            age: latest.age,
            dependents_count: latest.dependents_count,
            income_replacement_years: latest.income_replacement_years,
            outstanding_loans: latest.outstanding_loans,
            education_needs: latest.education_needs,
            existing_coverage: latest.existing_coverage,
            other_resources: latest.other_resources,
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load previous assessment");
      } finally {
        setLoading(false);
      }
    })();
  }, [reset]);

  const onSubmit = async (values: ProtectionGapInput) => {
    setSubmitting(true);
    setError(null);
    try {
      const calculated = await api.calculateProtectionGap({
        annual_income: Number(values.annual_income),
        age: Number(values.age),
        dependents_count: Number(values.dependents_count),
        income_replacement_years: Number(values.income_replacement_years),
        outstanding_loans: Number(values.outstanding_loans || 0),
        education_needs: Number(values.education_needs || 0),
        existing_coverage: Number(values.existing_coverage || 0),
        other_resources: Number(values.other_resources || 0),
      });
      setResult(calculated);
      showToast("Illustrative protection gap calculated and saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Calculation failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading protection gap calculator..." />;

  const chartData = result
    ? [
        { name: "Protection Need", value: result.estimated_protection_need, fill: "#172342" },
        {
          name: "Existing + Resources",
          value: result.existing_coverage + result.other_resources,
          fill: "#168C83",
        },
        { name: "Protection Gap", value: result.estimated_protection_gap, fill: "#C7A34A" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-dark">
          Module 2 · Protection Gap Intelligence
        </span>
        <h1 className="mt-1 text-2xl font-bold text-navy">Estimate Your Protection Gap</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          A transparent, educational calculator to understand how income replacement, loans, and
          existing cover interact.
        </p>
      </div>

      <DisclaimerBanner text="This is an illustrative educational estimate, not a financial recommendation or an official Human Life Value assessment." />

      {error && <ErrorState message={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Input Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="card-surface space-y-4 p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">Your Inputs</h2>
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-navy"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Annual Income (₹)</label>
              <input
                type="number"
                className="input-field"
                {...register("annual_income", { required: "Required", min: 0 })}
              />
              {errors.annual_income && (
                <p className="mt-1 text-xs text-[#B83B2A]">Enter a valid non-negative income</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">Age (Years)</label>
              <input
                type="number"
                className="input-field"
                {...register("age", { required: true, min: 18, max: 80 })}
              />
              {errors.age && (
                <p className="mt-1 text-xs text-[#B83B2A]">Age must be between 18 and 80</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Financial Dependents
              </label>
              <input
                type="number"
                className="input-field"
                {...register("dependents_count", { required: true, min: 0, max: 20 })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Income Replacement Years
              </label>
              <input
                type="number"
                className="input-field"
                {...register("income_replacement_years", { required: true, min: 1, max: 40 })}
              />
              {errors.income_replacement_years && (
                <p className="mt-1 text-xs text-[#B83B2A]">1 to 40 years</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Outstanding Loans (₹)
              </label>
              <input
                type="number"
                className="input-field"
                {...register("outstanding_loans", { min: 0 })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Children&apos;s Education Needs (₹)
              </label>
              <input
                type="number"
                className="input-field"
                {...register("education_needs", { min: 0 })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Existing Life Cover (₹)
              </label>
              <input
                type="number"
                className="input-field"
                {...register("existing_coverage", { min: 0 })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-navy">
                Other Financial Resources (₹)
              </label>
              <input
                type="number"
                className="input-field"
                {...register("other_resources", { min: 0 })}
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Calculator className="h-4 w-4" />
            {submitting ? "Calculating..." : "Calculate & Save Estimate"}
          </button>
        </form>

        {/* Results Panel */}
        <div className="space-y-6 lg:col-span-7">
          {result ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="card-surface p-5">
                  <p className="text-xs font-medium text-ink-secondary">Estimated Protection Need</p>
                  <p className="mt-1.5 text-xl font-bold text-navy">
                    {formatINRCompact(result.estimated_protection_need)}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-secondary">
                    {formatINR(result.estimated_protection_need)}
                  </p>
                </div>
                <div className="card-surface p-5">
                  <p className="text-xs font-medium text-ink-secondary">Existing Cover</p>
                  <p className="mt-1.5 text-xl font-bold text-teal-dark">
                    {formatINRCompact(result.existing_coverage)}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-secondary">
                    + {formatINRCompact(result.other_resources)} resources
                  </p>
                </div>
                <div className="card-surface border-gold/40 bg-[#FBF9F2] p-5">
                  <p className="text-xs font-medium text-[#8B6B1E]">Estimated Protection Gap</p>
                  <p className="mt-1.5 text-xl font-bold text-navy">
                    {formatINRCompact(result.estimated_protection_gap)}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-secondary">
                    {formatINR(result.estimated_protection_gap)}
                  </p>
                </div>
              </div>

              <div className="card-surface p-6">
                <h3 className="text-sm font-bold text-navy">Visual Comparison</h3>
                <div className="mt-4 h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EFECE4" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#252B38" }} />
                      <YAxis
                        tickFormatter={(v) => formatINRCompact(Number(v))}
                        tick={{ fontSize: 11, fill: "#777D89" }}
                      />
                      <Tooltip formatter={(value) => formatINR(Number(value))} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="mt-4 rounded-xl bg-[#F8F6F0] p-4 text-sm leading-relaxed text-ink">
                  {result.explanation}
                </p>
              </div>

              <div className="card-surface p-6">
                <h3 className="text-sm font-bold text-navy">Transparent Calculation Breakdown</h3>
                <div className="mt-3 divide-y divide-[#EFECE4]">
                  {result.breakdown.map((item) => (
                    <div key={item.label} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-navy">{item.label}</p>
                        <p className="text-xs text-ink-secondary">{item.description}</p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          item.category === "need" ? "text-navy" : "text-teal-dark"
                        }`}
                      >
                        {item.category === "offset" ? "− " : "+ "}
                        {formatINR(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <Link to="/discover" className="btn-teal">
                    Explore Matching Categories
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="card-surface p-8 text-center text-sm text-ink-secondary">
              Enter your details and click Calculate to view your illustrative breakdown.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

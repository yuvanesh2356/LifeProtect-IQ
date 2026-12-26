import { AlertCircle, Info, Loader2, RefreshCw } from "lucide-react";

export function LoadingState({ label = "Loading data..." }: { label?: string }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center p-10 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-teal" />
      <p className="mt-3 text-sm font-medium text-ink-secondary">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card-surface border-[#F1CFC9] bg-[#FFF9F8] p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B83B2A]" />
          <div>
            <h3 className="text-sm font-semibold text-navy">Unable to load data</h3>
            <p className="mt-1 text-sm text-ink-secondary">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-secondary shrink-0">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="card-surface p-8 text-center">
      <p className="text-base font-semibold text-navy">{title}</p>
      <p className="mt-1.5 text-sm text-ink-secondary">{description}</p>
    </div>
  );
}

export function DisclaimerBanner({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#E5DEC9] bg-[#FBF9F2] px-4 py-3 text-xs leading-relaxed text-ink-secondary">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
      <span>{text}</span>
    </div>
  );
}

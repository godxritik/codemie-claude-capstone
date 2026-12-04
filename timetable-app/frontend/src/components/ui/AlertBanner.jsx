import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion.js';

const BASE = 'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm backdrop-blur-xl';
const TONE_ERROR = 'border-rose-400/30 bg-rose-500/10 text-rose-200';
const TONE_SUCCESS = 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200';
const ENTER_CONGRATS = 'relative overflow-hidden animate-congrats-in motion-reduce:animate-congrats-fade';
const ENTER_CONGRATS_REDUCED = 'relative overflow-hidden animate-congrats-fade';
const ICON_BASE = 'mt-0.5 shrink-0';
const ICON_CONGRATS = 'relative mt-0.5 shrink-0 animate-icon-pop motion-reduce:animate-none';

export default function AlertBanner({ notice, onDismiss }) {
  const prefersReduced = usePrefersReducedMotion();
  if (!notice) return null;

  const isError = notice.type === 'error';
  const isCongrats = !isError && notice.variant === 'congrats';
  const animated = isCongrats && !prefersReduced;
  const tone = isError ? TONE_ERROR : TONE_SUCCESS;
  const enter = isCongrats ? (prefersReduced ? ENTER_CONGRATS_REDUCED : ENTER_CONGRATS) : 'animate-fade-in';
  const Icon = isError ? AlertTriangle : CheckCircle2;

  return (
    <div role={isError ? 'alert' : 'status'} className="no-print mb-4">
      <div key={isCongrats ? `congrats-${notice.id}` : 'notice'} className={`${BASE} ${tone} ${enter}`}>
        {animated && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer-sweep motion-reduce:hidden"
          />
        )}
        <Icon size={18} aria-hidden="true" className={animated ? ICON_CONGRATS : ICON_BASE} />
        <p className={isCongrats ? 'relative flex-1' : 'flex-1'}>{notice.message}</p>
        <button
          type="button"
          aria-label="Dismiss message"
          onClick={onDismiss}
          className={`rounded-md p-1 transition-colors hover:bg-white/10${isCongrats ? ' relative' : ''}`}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

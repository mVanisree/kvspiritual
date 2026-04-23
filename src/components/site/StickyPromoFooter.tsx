import { useEffect, useMemo, useState } from "react";
import { Clock, Sparkles, X } from "lucide-react";

export type StickyPromoConfig = {
  enabled: boolean;
  program: string;
  price: string;
  endAt: string; // ISO datetime string, may be ""
  buttonText: string;
  buttonLink: string;
};

function diffParts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return { days, hours, minutes, seconds, total };
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function StickyPromoFooter({ config }: { config: StickyPromoConfig }) {
  const [dismissed, setDismissed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const endTime = useMemo(() => {
    if (!config.endAt) return null;
    const t = new Date(config.endAt).getTime();
    return Number.isFinite(t) ? t : null;
  }, [config.endAt]);

  useEffect(() => {
    if (!endTime) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [endTime]);

  if (!config.enabled || dismissed) return null;

  const remaining = endTime ? endTime - now : null;
  const expired = remaining !== null && remaining <= 0;
  if (expired) return null; // hide once countdown is over

  const parts = remaining !== null ? diffParts(remaining) : null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] pointer-events-none">
      <div className="mx-auto max-w-6xl px-2 pb-2 sm:px-4 sm:pb-4">
        <div
          className="pointer-events-auto relative overflow-hidden rounded-2xl border border-gold/30 bg-[oklch(0.15_0.05_280)]/92 px-3 py-2.5 text-white shadow-elegant backdrop-blur-xl sm:px-6 sm:py-3.5"
          role="region"
          aria-label="Limited time offer"
        >
          {/* Gold accent glow */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_120%_at_50%_0%,oklch(0.85_0.15_85/0.18),transparent_70%)]" />

          <div className="relative flex items-center justify-between gap-2 sm:gap-5">
            {/* Left: Program + price */}
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold sm:flex">
                <Sparkles size={18} />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold leading-tight text-white sm:text-base">
                  {config.program}
                </p>
                {config.price && (
                  <p className="mt-0.5 flex items-baseline gap-1.5 text-[11px] text-white/60 sm:text-xs">
                    <span>From</span>
                    <span className="font-sans text-base font-extrabold tracking-tight text-gold tabular-nums sm:text-lg">
                      {config.price}
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* Middle: countdown — hidden on very small screens */}
            {parts && (
              <div className="hidden items-center gap-1.5 text-white/90 md:flex">
                <Clock size={14} className="text-gold" />
                <div className="flex items-center gap-1 font-sans text-sm tabular-nums">
                  {parts.days > 0 && (
                    <>
                      <TimeBox value={parts.days} label="d" />
                      <Sep />
                    </>
                  )}
                  <TimeBox value={parts.hours} label="h" />
                  <Sep />
                  <TimeBox value={parts.minutes} label="m" />
                  <Sep />
                  <TimeBox value={parts.seconds} label="s" />
                </div>
              </div>
            )}

            {/* Right: CTA + close */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              {/* Compact mobile timer */}
              {parts && (
                <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-1.5 py-1 font-sans text-[11px] font-semibold tabular-nums text-white/85 md:hidden">
                  <Clock size={11} className="text-gold" />
                  {parts.days > 0 && <span>{parts.days}d</span>}
                  <span>{pad(parts.hours)}:{pad(parts.minutes)}:{pad(parts.seconds)}</span>
                </span>
              )}
              <a
                href={config.buttonLink || "#"}
                target={config.buttonLink?.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gold-grad px-4 py-2 text-xs font-bold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.03] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                {config.buttonText || "Enroll Now"}
              </a>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                aria-label="Dismiss promo bar"
                className="hidden rounded-full p-1.5 text-white/50 transition-smooth hover:bg-white/10 hover:text-white sm:inline-flex"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-baseline gap-0.5 rounded-md bg-white/5 px-1.5 py-1">
      <span className="font-semibold tabular-nums">{pad(value)}</span>
      <span className="text-[10px] text-white/50">{label}</span>
    </span>
  );
}

function Sep() {
  return <span className="text-gold/60">:</span>;
}

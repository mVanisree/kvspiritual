import type { AboutContent } from "@/lib/queries";
import { useReveal } from "@/hooks/useReveal";
import { useEffect } from "react";

export function About({ data }: { data: AboutContent | null }) {
  const ref = useReveal<HTMLDivElement>();

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log("[About] data updated, photo_url:", data?.photo_url);
  }, [data?.photo_url]);

  if (!data) return null;

  return (
    <section id="about" className="relative overflow-hidden bg-background py-24 sm:py-32">
      <div
        className="pointer-events-none absolute -left-32 top-1/3 h-80 w-80 rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--gradient-gold)" }}
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 sm:px-8 lg:grid-cols-12">
        <div ref={ref} className="reveal lg:col-span-5">
          <div className="relative mx-auto max-w-md">
            <div
              className="absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl"
              style={{ background: "var(--gradient-gold)" }}
            />
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/40 bg-muted shadow-elegant">
              {data.photo_url ? (
                <img
                  key={data.photo_url}
                  src={data.photo_url}
                  alt={data.founder_name}
                  loading="eager"
                  onError={(e) => console.error("[About] image failed to load:", e.currentTarget.src)}
                  className="block aspect-[4/5] h-auto w-full object-cover"
                  style={{ maxWidth: "100%", display: "block" }}
                />
              ) : (
                <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-indigo-deep/10 to-gold/10 font-display text-6xl text-gold/60">
                  {(data.founder_name || "K").charAt(0)}
                </div>
              )}
            </div>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-grad px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[oklch(0.18_0.05_280)] shadow-glow-gold">
              Founder
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            About the Healer
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Meet <span className="gold-text-grad">{data.founder_name}</span>
          </h2>
          <div className="mt-6 h-px w-16 bg-gold-grad" />
          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted-foreground">
            {data.description}
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              ["300+", "Lives Healed"],
              ["10+", "Modalities"],
              ["Global", "Certified"],
            ].map(([n, l]) => (
              <div
                key={l}
                className="rounded-2xl border border-border bg-card p-4 text-center shadow-card-soft"
              >
                <div className="font-display text-2xl font-semibold text-indigo-deep">{n}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

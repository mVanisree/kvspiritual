import type { Certification } from "@/lib/queries";

export function Certifications({ items }: { items: Certification[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-[oklch(0.09_0.04_280)] py-24 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-25"
           style={{
             backgroundImage:
               "radial-gradient(circle at 50% 50%, oklch(0.78 0.14 85 / 0.25), transparent 60%)",
           }}
      />
      <div className="relative mx-auto max-w-6xl px-5 text-center sm:px-8">
        <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">✦ Recognized ✦</p>
        <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          Trusted & Officially <span className="gold-text-grad">Recognized</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-white/65">
          Backed by official certifications, governed by trust.
        </p>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {items.map((c) => (
            <div
              key={c.id}
              className="group relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-white/[0.04] to-white/[0.01] p-8 backdrop-blur-md transition-smooth hover:-translate-y-1 hover:border-gold hover:shadow-glow-gold"
            >
              <div
                aria-hidden="true"
                className="absolute -inset-px rounded-3xl opacity-0 transition-smooth group-hover:opacity-100"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.78 0.14 85 / 0.15), oklch(0.55 0.18 305 / 0.15))",
                  filter: "blur(16px)",
                }}
              />
              <div className="relative">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-grad text-3xl shadow-glow-gold">
                  <span aria-hidden>{c.icon}</span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-semibold gold-text-grad">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{c.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-2xl space-y-2 text-center">
          <p
            className="font-display text-base font-semibold gold-text-grad sm:text-lg"
            style={{ textShadow: "0 0 24px oklch(0.78 0.14 85 / 0.45)" }}
          >
            Government Recognized · Internationally Certified · Legally Licensed
          </p>
          <p
            className="font-display text-lg text-gold sm:text-xl"
            style={{ textShadow: "0 0 18px oklch(0.78 0.14 85 / 0.35)" }}
          >
            మీ healing journey మాతో 100% safe &amp; trusted 🙏
          </p>
        </div>
      </div>
    </section>
  );
}

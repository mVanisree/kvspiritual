import { useMemo, useState } from "react";
import type { Problem, ProblemCategory } from "@/lib/queries";
import { Sparkles } from "lucide-react";

export function Problems({
  categories,
  problems,
}: {
  categories: ProblemCategory[];
  problems: Problem[];
}) {
  const [active, setActive] = useState<string>("all");

  const filtered = useMemo(() => {
    if (active === "all") return problems;
    return problems.filter((p) => p.category_id === active);
  }, [active, problems]);

  return (
    <section id="problems" className="relative bg-background py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            Big Problems We Solve
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Your problem isn't{" "}
            <span className="gold-text-grad">unsolvable</span>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            మీ సమస్య ఏదైనా సరే — మీరు ఒంటరిగా పోరాడనవసరం లేదు 🙏
          </p>
        </div>

        {/* Category filter */}
        <div className="mt-12 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setActive("all")}
            className={`rounded-full border px-5 py-2 text-sm font-medium transition-smooth ${
              active === "all"
                ? "border-gold bg-gold-grad text-[oklch(0.18_0.05_280)]"
                : "border-border bg-card text-muted-foreground hover:border-gold hover:text-foreground"
            }`}
          >
            All Issues
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition-smooth ${
                active === c.id
                  ? "border-gold bg-gold-grad text-[oklch(0.18_0.05_280)]"
                  : "border-border bg-card text-muted-foreground hover:border-gold hover:text-foreground"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-smooth hover:-translate-y-1 hover:border-gold/60 hover:shadow-elegant"
            >
              <div
                className="absolute inset-x-0 top-0 h-1 bg-gold-grad opacity-0 transition-smooth group-hover:opacity-100"
              />
              <h3 className="font-display text-xl font-semibold text-indigo-deep">{p.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {p.description}
              </p>
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/[0.06] p-3">
                <Sparkles size={14} className="mt-0.5 flex-shrink-0 text-gold" />
                <p className="text-xs font-medium text-foreground/85">{p.healing_methods}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

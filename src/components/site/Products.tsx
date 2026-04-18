import type { Product } from "@/lib/queries";
import { Star, ShoppingBag } from "lucide-react";

export function Products({ items }: { items: Product[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section id="store" className="relative bg-background py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            ✦ Sacred Store ✦
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            🛍️ Store / <span className="gold-text-grad">Products</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Energised tools and sacred objects, hand-picked to support your spiritual journey.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <article
              key={p.id}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant hover:border-gold/40"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/40">
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-smooth group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ShoppingBag size={48} />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-lg font-semibold text-indigo-deep">
                  {p.title}
                </h3>
                {p.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={i < p.rating ? "currentColor" : "none"}
                      className={i < p.rating ? "" : "text-muted-foreground/30"}
                    />
                  ))}
                </div>
                {p.feedback && (
                  <blockquote className="mt-3 rounded-xl border-l-2 border-gold/60 bg-secondary/40 px-3 py-2 text-xs italic text-foreground/80">
                    "{p.feedback}"
                  </blockquote>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

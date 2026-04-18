import type { Testimonial } from "@/lib/queries";
import { Quote, Star } from "lucide-react";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) {
    return (
      <section id="testimonials" className="bg-background py-24 sm:py-32">
        <div className="mx-auto max-w-3xl px-6 text-center sm:px-8">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            Stories of Transformation
          </p>
          <h2 className="font-display text-4xl font-semibold text-foreground sm:text-5xl">
            Sacred testimonials, <span className="gold-text-grad">coming soon</span>
          </h2>
          <p className="mt-5 text-muted-foreground">
            Real stories from our community will appear here. The admin can add testimonials from
            the dashboard.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="testimonials" className="relative bg-background py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            Stories of Transformation
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Voices from the <span className="gold-text-grad">community</span>
          </h2>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => {
            const rating = t.rating ?? 0;
            const hasPhoto = Boolean(t.photo_url);

            // IMAGE-FIRST CARD (screenshot style)
            if (hasPhoto) {
              return (
                <figure
                  key={t.id}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-card-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant"
                >
                  <div className="overflow-hidden rounded-xl bg-muted">
                    <img
                      src={t.photo_url as string}
                      alt={t.name}
                      loading="lazy"
                      className="block h-auto w-full object-contain"
                      style={{ maxWidth: "100%" }}
                    />
                  </div>
                  {(t.name || t.message || t.location) && (
                    <figcaption className="px-2 pb-1 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="font-display text-sm font-semibold text-indigo-deep">
                            {t.name}
                          </div>
                          {t.location && (
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                              {t.location}
                            </div>
                          )}
                        </div>
                        {rating > 0 && (
                          <div className="flex gap-0.5 text-gold">
                            {Array.from({ length: rating }).map((_, i) => (
                              <Star key={i} size={12} fill="currentColor" />
                            ))}
                          </div>
                        )}
                      </div>
                      {t.message && (
                        <p className="mt-2 text-sm italic leading-relaxed text-foreground/80">
                          "{t.message}"
                        </p>
                      )}
                    </figcaption>
                  )}
                </figure>
              );
            }

            // TEXT-ONLY FALLBACK
            const initials = t.name
              .split(/\s+/)
              .map((s) => s[0])
              .filter(Boolean)
              .slice(0, 2)
              .join("")
              .toUpperCase();
            return (
              <figure
                key={t.id}
                className="relative flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-card-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant"
              >
                <Quote className="absolute right-6 top-6 text-gold/30" size={36} />
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-grad font-display text-base font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold">
                    {initials || "★"}
                  </div>
                  <div>
                    <div className="font-display text-base font-semibold text-indigo-deep">
                      {t.name}
                    </div>
                    {t.location && (
                      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                        {t.location}
                      </div>
                    )}
                  </div>
                </div>
                {rating > 0 && (
                  <div className="mb-3 flex gap-1 text-gold">
                    {Array.from({ length: rating }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                )}
                {t.message && (
                  <blockquote className="flex-1 text-base italic leading-relaxed text-foreground/85">
                    "{t.message}"
                  </blockquote>
                )}
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

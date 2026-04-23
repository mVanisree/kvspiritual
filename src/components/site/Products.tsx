import { useState } from "react";
import type { Product } from "@/lib/queries";
import { Star, ShoppingBag, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";

const DEFAULT_BUY_NUMBER = "7036031795";

function ProductCard({ p }: { p: Product }) {
  const images = (p.image_urls && p.image_urls.length > 0)
    ? p.image_urls.filter(Boolean)
    : (p.image_url ? [p.image_url] : []);
  const [idx, setIdx] = useState(0);
  const rating = p.rating ?? 0;

  const number = (p.whatsapp_number || DEFAULT_BUY_NUMBER).replace(/\D/g, "");
  const message = p.whatsapp_message || `Hi I want to buy ${p.title}`;
  const buyHref = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant hover:border-gold/40">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-secondary/40">
        {images.length > 0 ? (
          <>
            <img
              src={images[idx]}
              alt={p.title}
              loading="lazy"
              className="h-full w-full object-cover transition-smooth group-hover:scale-105"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur transition hover:bg-black/60"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white backdrop-blur transition hover:bg-black/60"
                >
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
                  {images.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-1.5 rounded-full ${i === idx ? "bg-white" : "bg-white/40"}`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <ShoppingBag size={48} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-lg font-semibold text-indigo-deep">{p.title}</h3>
        {p.description && (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
        )}
        {rating > 0 && (
          <div className="mt-3 flex items-center gap-1 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={14}
                fill={i < rating ? "currentColor" : "none"}
                className={i < rating ? "" : "text-muted-foreground/30"}
              />
            ))}
          </div>
        )}
        {p.feedback && (
          <blockquote className="mt-3 rounded-xl border-l-2 border-gold/60 bg-secondary/40 px-3 py-2 text-xs italic text-foreground/80">
            "{p.feedback}"
          </blockquote>
        )}

        {p.price && (
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold gold-text-grad">{p.price}</span>
            {p.strike_price && (
              <span className="text-sm text-muted-foreground line-through">{p.strike_price}</span>
            )}
          </div>
        )}

        <a
          href={buyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-gold-grad px-5 py-2.5 text-sm font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02]"
        >
          <MessageCircle size={14} /> Buy Now on WhatsApp
        </a>
      </div>
    </article>
  );
}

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
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import type { Product } from "@/lib/queries";
import { Star, ShoppingBag, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";

const DEFAULT_BUY_NUMBER = "7036031795";

/** Parse a price like "₹1,999" or "1999" into a number. Returns NaN if not parseable. */
function parsePrice(s?: string | null): number {
  if (!s) return NaN;
  const cleaned = s.replace(/[^0-9.]/g, "");
  if (!cleaned) return NaN;
  return parseFloat(cleaned);
}

/** Format a number with grouped digits and a ₹ symbol. */
function formatINR(n: number): string {
  if (!Number.isFinite(n)) return "";
  return `₹${n.toLocaleString("en-IN")}`;
}

/** Display a price string nicely: if it already has ₹ keep it; ensure thin gap after symbol. */
function displayPrice(raw?: string | null): string {
  if (!raw) return "";
  const n = parsePrice(raw);
  if (Number.isFinite(n)) return formatINR(n);
  return raw;
}

function ProductCard({ p }: { p: Product }) {
  const images = (p.image_urls && p.image_urls.length > 0)
    ? p.image_urls.filter(Boolean)
    : (p.image_url ? [p.image_url] : []);
  const [idx, setIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const rating = p.rating ?? 0;
  const isLongDescription = (p.description?.length ?? 0) > 90;

  const number = (p.whatsapp_number || DEFAULT_BUY_NUMBER).replace(/\D/g, "");
  const message = p.whatsapp_message || `Hi I want to buy ${p.title}`;
  const buyHref = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  const prev = (e: React.MouseEvent) => { e.preventDefault(); setIdx((i) => (i - 1 + images.length) % images.length); };
  const next = (e: React.MouseEvent) => { e.preventDefault(); setIdx((i) => (i + 1) % images.length); };

  const offerNum = parsePrice(p.price);
  const strikeNum = parsePrice(p.strike_price);
  const discount =
    Number.isFinite(offerNum) && Number.isFinite(strikeNum) && strikeNum > offerNum
      ? Math.round(((strikeNum - offerNum) / strikeNum) * 100)
      : 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft transition-smooth hover:-translate-y-1 hover:shadow-elegant hover:border-gold/40">
      <div className="relative aspect-square w-full overflow-hidden bg-secondary/40">
        {images.length > 0 ? (
          <>
            <img
              src={images[idx]}
              alt={p.title}
              loading="lazy"
              className="h-full w-full object-cover transition-smooth group-hover:scale-105"
            />
            {discount > 0 && (
              <span className="absolute left-2 top-2 rounded-md bg-destructive px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-destructive-foreground shadow-soft sm:text-xs">
                {discount}% OFF
              </span>
            )}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/60 sm:p-1.5"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-1 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 hover:bg-black/60 sm:p-1.5"
                >
                  <ChevronRight size={14} />
                </button>
                <div className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 gap-1">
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
            <ShoppingBag size={40} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 font-sans text-sm font-semibold leading-snug text-indigo-deep sm:text-base">
          {p.title}
        </h3>

        {rating > 0 && (
          <div className="mt-1.5 flex items-center gap-0.5 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={12}
                fill={i < rating ? "currentColor" : "none"}
                className={i < rating ? "" : "text-muted-foreground/30"}
              />
            ))}
          </div>
        )}

        {p.description && (
          <div className="mt-1.5">
            <p
              className={`text-xs leading-relaxed text-muted-foreground transition-all sm:text-[13px] ${
                expanded ? "" : "line-clamp-2"
              }`}
            >
              {p.description}
            </p>
            {isLongDescription && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setExpanded((v) => !v);
                }}
                className="mt-1 text-[11px] font-semibold text-gold hover:underline sm:text-xs"
              >
                {expanded ? "Read Less" : "Read More"}
              </button>
            )}
          </div>
        )}

        {/* Pricing */}
        {(p.price || p.strike_price) && (
          <div className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            {p.price && (
              <span className="font-num text-2xl font-extrabold tracking-tight text-gold sm:text-[26px]">
                {displayPrice(p.price)}
              </span>
            )}
            {p.strike_price && (
              <span className="font-num text-sm font-medium text-muted-foreground/70 line-through sm:text-base">
                {displayPrice(p.strike_price)}
              </span>
            )}
          </div>
        )}

        {p.feedback && (
          <blockquote className="mt-2 line-clamp-2 rounded-lg border-l-2 border-gold/60 bg-secondary/40 px-2 py-1.5 text-[11px] italic text-foreground/80 sm:text-xs">
            "{p.feedback}"
          </blockquote>
        )}

        <a
          href={buyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full bg-gold-grad px-3 py-2 text-xs font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02] sm:mt-3 sm:px-4 sm:py-2.5 sm:text-sm"
          style={{ marginTop: "0.75rem" }}
        >
          <MessageCircle size={13} /> Buy Now
        </a>
      </div>
    </article>
  );
}

export function Products({ items }: { items: Product[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section id="store" className="relative bg-background py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            ✦ Sacred Store ✦
          </p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-5xl">
            🛍️ Store / <span className="gold-text-grad">Products</span>
          </h2>
          <p className="mt-4 text-sm text-muted-foreground sm:text-base">
            Energised tools and sacred objects, hand-picked to support your spiritual journey.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

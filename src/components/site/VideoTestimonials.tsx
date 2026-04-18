import { type VideoTestimonial, toEmbedUrl } from "@/lib/queries";
import { ExternalLink, PlayCircle } from "lucide-react";

export function VideoTestimonials({ items }: { items: VideoTestimonial[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section id="video-testimonials" className="relative overflow-hidden bg-[oklch(0.11_0.04_280)] py-24 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-20"
           style={{
             backgroundImage:
               "radial-gradient(circle at 20% 30%, oklch(0.78 0.14 85 / 0.4), transparent 45%), radial-gradient(circle at 80% 70%, oklch(0.55 0.18 305 / 0.3), transparent 45%)",
           }}
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">✦ Real Stories ✦</p>
          <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
            ✨ Real <span className="gold-text-grad">Transformations</span> from Our Students ✨
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/65">
            Watch their journeys — healing, awakening, and stepping into new beginnings.
          </p>
        </div>

        <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => {
            const embed = toEmbedUrl(v.video_url);
            return (
              <article
                key={v.id}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-md shadow-elegant transition-smooth hover:border-gold/40 hover:-translate-y-1"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  {embed.src ? (
                    <iframe
                      src={embed.src}
                      title={v.title ?? "Student transformation"}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full"
                    />
                  ) : (
                    <a
                      href={v.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-indigo-deep to-[oklch(0.2_0.07_300)] text-white/80 transition hover:text-gold"
                    >
                      <PlayCircle size={56} />
                      <span className="flex items-center gap-1 text-sm">
                        Watch on link <ExternalLink size={14} />
                      </span>
                    </a>
                  )}
                </div>
                {(v.title || v.description) && (
                  <div className="p-5">
                    {v.title && (
                      <h3 className="font-display text-lg font-semibold text-white">{v.title}</h3>
                    )}
                    {v.description && (
                      <p className="mt-1.5 text-sm leading-relaxed text-white/65">{v.description}</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

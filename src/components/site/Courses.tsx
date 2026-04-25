import type { Course, ContactInfo } from "@/lib/queries";
import { Check, Crown } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";

const TIER_CLASS: Record<string, string> = {
  Bronze: "tier-bronze",
  Silver: "tier-silver",
  Gold: "tier-gold",
  Diamond: "tier-diamond",
  Quantum: "tier-quantum",
};

function CourseCard({ course, contact }: { course: Course; contact: ContactInfo | null }) {
  const ref = useReveal<HTMLDivElement>();
  const number = contact?.whatsapp_number || "7036031795";
  const href = `https://wa.me/${number}?text=${encodeURIComponent(course.whatsapp_message)}`;
  const featured = course.tier === "Gold";

  return (
    <div
      ref={ref}
      className={`reveal group relative flex flex-col overflow-hidden rounded-3xl border bg-card p-7 transition-smooth hover:-translate-y-2 ${
        featured ? "border-gold shadow-glow-gold" : "border-border shadow-card-soft hover:shadow-elegant"
      }`}
    >
      {featured && (
        <div className="absolute right-5 top-5 inline-flex items-center gap-1 rounded-full bg-gold-grad px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[oklch(0.18_0.05_280)]">
          <Crown size={10} /> Most Popular
        </div>
      )}

      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white shadow-md ${
          TIER_CLASS[course.tier] || "tier-silver"
        }`}
      >
        L{course.level}
      </div>

      <p className="mt-5 text-xs font-bold uppercase tracking-[0.25em] text-gold">
        {course.tier}
      </p>
      <h3 className="mt-2 font-display text-2xl font-semibold leading-snug text-indigo-deep">
        {course.name}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{course.duration}</p>

      <div className="mt-5 flex items-baseline gap-2.5 flex-wrap">
        <span className="font-num text-4xl font-extrabold tracking-tight text-gold">{course.price}</span>
        {course.strike_price && (
          <span className="font-num text-lg font-medium text-muted-foreground/70 line-through">{course.strike_price}</span>
        )}
      </div>

      <ul className="mt-6 space-y-3 border-t border-border pt-5">
        {course.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm text-foreground/85">
            <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
              <Check size={12} strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-7 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-smooth ${
          featured
            ? "bg-gold-grad text-[oklch(0.18_0.05_280)] shadow-glow-gold hover:scale-[1.03]"
            : "bg-indigo-grad text-white hover:opacity-90"
        }`}
      >
        Join Now →
      </a>
    </div>
  );
}

export function Courses({
  courses,
  contact,
}: {
  courses: Course[];
  contact: ContactInfo | null;
}) {
  return (
    <section id="courses" className="relative bg-[oklch(0.97_0.012_285)] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            Choose Your Path
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Healing Programs &{" "}
            <span className="gold-text-grad">Mastery Levels</span>
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            Five carefully designed levels — from your first 11 days of foundation to lifetime
            mastermind access.
          </p>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} contact={contact} />
          ))}
        </div>
      </div>
    </section>
  );
}

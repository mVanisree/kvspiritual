import {
  Brain, Heart, Hand, Calculator, Sparkles, Sun, Infinity as InfIcon, Flower2, Wind, Star,
} from "lucide-react";
import { SERVICES } from "@/lib/queries";

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  "Mindset Healing": Brain,
  "Ho'oponopono": Heart,
  EFT: Hand,
  Numerology: Calculator,
  "Soul Awakening": Sparkles,
  "Chakra Healing": Sun,
  "Karmic Healing": InfIcon,
  Heartfulness: Flower2,
  "Yoga & Pranayama": Wind,
  Manifestation: Star,
};

export function Services() {
  return (
    <section id="services" className="relative bg-[oklch(0.97_0.012_285)] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
            Services Offered
          </p>
          <h2 className="font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            Healing modalities we{" "}
            <span className="gold-text-grad">specialize in</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {SERVICES.map((name) => {
            const Icon = ICONS[name] || Sparkles;
            return (
              <div
                key={name}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 text-center shadow-card-soft transition-smooth hover:-translate-y-1 hover:border-gold/60 hover:shadow-elegant"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-grad text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth group-hover:scale-110">
                  <Icon size={24} />
                </span>
                <span className="text-sm font-semibold text-foreground">{name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

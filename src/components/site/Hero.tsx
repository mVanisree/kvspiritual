import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section
      id="top"
      className="relative isolate min-h-screen overflow-hidden bg-hero text-white chakra-glow"
    >
      {/* Subtle mandala lines */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.06]"
           style={{
             backgroundImage:
               "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
             backgroundSize: "32px 32px",
           }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 pt-32 pb-20 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/[0.04] px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-gold-soft backdrop-blur"
        >
          <Sparkles size={14} className="text-gold" />
          Sacred · Healing · Awakening
        </motion.div>

        <motion.h1
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="font-display text-5xl font-semibold leading-[1.05] sm:text-7xl md:text-8xl"
        >
          Welcome to{" "}
          <span className="gold-text-grad">KV Spiritual</span>
          <br />
          <span className="text-white/85">Community</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mt-8 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl"
        >
          A sacred space created for those who are ready to{" "}
          <span className="font-medium text-gold-soft">Heal</span>
          <span className="mx-2 text-gold/60">·</span>
          <span className="font-medium text-gold-soft">Align</span>
          <span className="mx-2 text-gold/60">·</span>
          <span className="font-medium text-gold-soft">Manifest</span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row"
        >
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-gold-grad px-8 py-4 text-base font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.04]"
          >
            Book Your Session
            <span className="transition-smooth group-hover:translate-x-1">→</span>
          </a>
          <a
            href="#courses"
            className="rounded-full border border-white/25 px-7 py-4 text-base font-medium text-white/90 backdrop-blur-sm transition-smooth hover:border-gold hover:text-gold"
          >
            Explore Courses
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.7 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-xs uppercase tracking-[0.3em] text-white/50"
        >
          <span>300+ Lives Transformed</span>
          <span className="hidden h-1 w-1 rounded-full bg-gold sm:block" />
          <span>Internationally Certified</span>
          <span className="hidden h-1 w-1 rounded-full bg-gold sm:block" />
          <span>Proddatur · Andhra Pradesh</span>
        </motion.div>
      </div>
    </section>
  );
}

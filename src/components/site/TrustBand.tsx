export function TrustBand() {
  return (
    <section className="relative overflow-hidden bg-indigo-grad py-20 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-20"
           style={{
             backgroundImage:
               "radial-gradient(circle at 20% 50%, oklch(0.78 0.14 85 / 0.5), transparent 40%), radial-gradient(circle at 80% 50%, oklch(0.55 0.18 305 / 0.4), transparent 40%)",
           }}
      />
      <div className="relative mx-auto max-w-4xl px-6 text-center sm:px-8">
        <p className="mb-4 text-xs uppercase tracking-[0.4em] text-gold">✦ Trust & Transformation ✦</p>
        <h3 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
          <span className="gold-text-grad">300+ students</span> transformed.
        </h3>
        <p className="mt-4 font-display text-2xl text-white/85 sm:text-3xl">
          మీరు తర్వాత కావచ్చు. 🙏
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-base text-white/65">
          Healing · Awakening · Manifestation · Transformation — guided by experience, blessed by
          tradition.
        </p>
      </div>
    </section>
  );
}

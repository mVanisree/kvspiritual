import type { ContactInfo } from "@/lib/queries";
import { Link } from "@tanstack/react-router";

export function Footer({ contact }: { contact: ContactInfo | null }) {
  return (
    <footer className="bg-[oklch(0.11_0.04_280)] text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:px-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-grad text-[oklch(0.18_0.05_280)] font-display text-lg font-bold">
              ॐ
            </span>
            <span className="font-display text-xl font-semibold text-white">
              KV <span className="gold-text-grad">Spiritual</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            A sacred community for healing, awakening, and manifestation. Guided by Kalpana Reddy.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Quick Links</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              ["#about", "About"],
              ["#courses", "Courses"],
              ["#problems", "Problems We Solve"],
              ["#services", "Services"],
              ["#testimonials", "Testimonials"],
              ["#contact", "Contact"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="transition-smooth hover:text-gold">{l}</a>
              </li>
            ))}
            <li>
              <Link to="/admin" className="text-white/40 transition-smooth hover:text-gold">
                Admin Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Get in Touch</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {contact?.phone && <li>📞 {contact.phone}</li>}
            {contact?.email && <li>✉ {contact.email}</li>}
            <li>📍 Proddatur, Andhra Pradesh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-white/40">
        © {new Date().getFullYear()} KV Spiritual · Crafted with devotion 🙏
      </div>
    </footer>
  );
}

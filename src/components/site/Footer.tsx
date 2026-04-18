import type { ContactInfo } from "@/lib/queries";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/kv-logo.jpeg";

export function Footer({
  contact,
  trustText,
}: {
  contact: ContactInfo | null;
  trustText: string | null;
}) {
  return (
    <footer className="bg-[oklch(0.11_0.04_280)] text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:px-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <img src={logo} alt="KV Spiritual" className="h-11 w-11 rounded-full object-cover ring-1 ring-gold/40" />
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
              ["#video-testimonials", "Video Stories"],
              ["#store", "Store"],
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

      <div className="border-t border-white/10 py-6 text-center text-xs text-white/50">
        {trustText ?? "© KV Spiritual · MSME Reg. · ISO Cert. · AP Labour Licensed · Proddatur"}
      </div>
    </footer>
  );
}

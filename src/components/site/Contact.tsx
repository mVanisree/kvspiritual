import type { ContactInfo } from "@/lib/queries";
import { Phone, Mail, Smartphone, Instagram, Youtube, MessageCircle } from "lucide-react";

export function Contact({ contact }: { contact: ContactInfo | null }) {
  if (!contact) return null;
  const waLink = `https://wa.me/${contact.whatsapp_number}?text=${encodeURIComponent("Hi, I'd like to book a session 🙏")}`;

  return (
    <section id="contact" className="relative overflow-hidden bg-hero py-24 text-white sm:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 20%, oklch(0.78 0.14 85 / 0.5), transparent 40%), radial-gradient(circle at 70% 80%, oklch(0.55 0.18 305 / 0.4), transparent 40%)",
        }}
      />
      <div className="relative mx-auto max-w-5xl px-6 text-center sm:px-8">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.3em] text-gold">
          Begin Your Journey
        </p>
        <h2 className="font-display text-4xl font-semibold leading-tight sm:text-6xl">
          Ready to <span className="gold-text-grad">heal & manifest?</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/75">
          Book a session today. Take the first step towards transformation.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold-grad px-8 py-4 text-base font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-105"
          >
            <MessageCircle size={18} /> Book Your Session
          </a>
          <a
            href={`tel:${contact.phone}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-4 text-base font-medium text-white transition-smooth hover:border-gold hover:text-gold"
          >
            <Phone size={16} /> Call {contact.phone}
          </a>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            { Icon: Phone, label: "Phone", value: contact.phone, href: `tel:${contact.phone}` },
            { Icon: Smartphone, label: "PhonePe", value: contact.phonepe || "", href: undefined },
            { Icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
          ].filter((i) => i.value).map(({ Icon, label, value, href }) => {
            const Inner = (
              <>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
                  <Icon size={16} />
                </span>
                <div className="text-left">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-white/50">{label}</div>
                  <div className="text-sm font-medium text-white">{value}</div>
                </div>
              </>
            );
            return href ? (
              <a key={label} href={href} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.03] p-4 backdrop-blur-sm transition-smooth hover:border-gold/50">
                {Inner}
              </a>
            ) : (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.03] p-4 backdrop-blur-sm">
                {Inner}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center gap-4">
          {contact.instagram_url && (
            <a href={contact.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
               className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white transition-smooth hover:border-gold hover:text-gold">
              <Instagram size={18} />
            </a>
          )}
          {contact.youtube_url && (
            <a href={contact.youtube_url} target="_blank" rel="noopener noreferrer" aria-label="YouTube"
               className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white transition-smooth hover:border-gold hover:text-gold">
              <Youtube size={18} />
            </a>
          )}
          {contact.whatsapp_community_url && (
            <a href={contact.whatsapp_community_url} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Community"
               className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-white transition-smooth hover:border-gold hover:text-gold">
              <MessageCircle size={18} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

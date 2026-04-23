import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/kv-logo.jpeg";

const links = [
  { href: "#about", label: "About" },
  { href: "#courses", label: "Courses" },
  { href: "#store", label: "Store" },
  { href: "#testimonials", label: "Feedbacks" },
  { href: "#video-testimonials", label: "Video Feedbacks" },
  { href: "#problems", label: "Problems" },
  { href: "#services", label: "Services" },
  { href: "#contact", label: "Contact" },
];

function smoothScrollTo(hash: string) {
  const id = hash.replace("#", "");
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("#")) {
      e.preventDefault();
      smoothScrollTo(href);
      setOpen(false);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-smooth ${
        scrolled
          ? "bg-[oklch(0.13_0.05_280/0.85)] backdrop-blur-xl border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2 group"
        >
          <img
            src={logo}
            alt="KV Spiritual"
            className="h-11 w-11 rounded-full object-cover ring-2 ring-gold/40 shadow-glow-gold"
          />
          <span className="font-display text-xl font-semibold tracking-wide text-white">
            KV <span className="gold-text-grad">Spiritual</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => handleNav(e, l.href)}
              className="text-sm font-medium text-white/75 hover:text-gold transition-smooth"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/admin"
            className="text-xs font-medium uppercase tracking-wider text-white/40 hover:text-gold transition-smooth"
          >
            Admin
          </Link>
          <a
            href="#contact"
            onClick={(e) => handleNav(e, "#contact")}
            className="rounded-full bg-gold-grad px-5 py-2 text-sm font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold hover:scale-105 transition-smooth"
          >
            Book Session
          </a>
        </nav>

        <button
          aria-label="Toggle menu"
          className="lg:hidden rounded-full p-2 text-white"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-white/10 bg-[oklch(0.13_0.05_280/0.97)] backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => handleNav(e, l.href)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-white/85 hover:bg-white/5"
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-sm font-medium text-white/60 hover:bg-white/5"
            >
              Admin
            </Link>
            <a
              href="#contact"
              onClick={(e) => handleNav(e, "#contact")}
              className="mt-2 rounded-full bg-gold-grad px-5 py-3 text-center text-sm font-semibold text-[oklch(0.18_0.05_280)]"
            >
              Book Your Session
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

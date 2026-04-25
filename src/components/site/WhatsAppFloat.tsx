import { MessageCircle } from "lucide-react";

export function WhatsAppFloat({ number }: { number: string }) {
  const href = `https://wa.me/${number}?text=${encodeURIComponent("Hi, I'd like to know more about KV Spiritual 🙏")}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 z-[55] flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-elegant transition-smooth hover:scale-110 sm:right-6 bottom-[100px] sm:bottom-[112px]"
      style={{ boxShadow: "0 8px 30px -8px #25D366aa" }}
    >
      <MessageCircle size={26} fill="currentColor" />
      <span className="absolute -top-1 -right-1 flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-[#25D366]" />
      </span>
    </a>
  );
}

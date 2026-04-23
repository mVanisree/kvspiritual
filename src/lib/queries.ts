import { supabase } from "@/integrations/supabase/client";

export type Course = {
  id: string;
  level: number;
  tier: string;
  name: string;
  duration: string;
  price: string;
  strike_price: string | null;
  features: string[];
  whatsapp_message: string;
  sort_order: number;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string | null;
  message: string | null;
  rating: number | null;
  photo_url: string | null;
  sort_order: number;
};

export type Problem = {
  id: string;
  category_id: string;
  title: string;
  description: string;
  healing_methods: string;
  sort_order: number;
};

export type ProblemCategory = {
  id: string;
  name: string;
  sort_order: number;
};

export type AboutContent = {
  id: string;
  founder_name: string;
  description: string;
  photo_url: string | null;
};

export type ContactInfo = {
  id: string;
  phone: string;
  phonepe: string | null;
  email: string;
  instagram_url: string | null;
  youtube_url: string | null;
  whatsapp_community_url: string | null;
  whatsapp_number: string;
};

export type VideoTestimonial = {
  id: string;
  video_url: string;
  title: string | null;
  description: string | null;
  sort_order: number;
};

export type Certification = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  sort_order: number;
};

export type SiteSetting = {
  id: string;
  key: string;
  value: string;
};

export type Product = {
  id: string;
  image_url: string;
  image_urls: string[];
  title: string;
  description: string;
  feedback: string;
  rating: number | null;
  price: string;
  strike_price: string | null;
  whatsapp_number: string | null;
  whatsapp_message: string | null;
  sort_order: number;
};

export async function fetchProducts(): Promise<Product[]> {
  const { data } = await supabase.from("products").select("*").order("sort_order");
  return (data ?? []) as Product[];
}

export async function fetchAbout(): Promise<AboutContent | null> {
  const { data } = await supabase.from("about_content").select("*").limit(1).maybeSingle();
  return data as AboutContent | null;
}

export async function fetchContact(): Promise<ContactInfo | null> {
  const { data } = await supabase.from("contact_info").select("*").limit(1).maybeSingle();
  return data as ContactInfo | null;
}

export async function fetchCourses(): Promise<Course[]> {
  const { data } = await supabase.from("courses").select("*").order("sort_order");
  return (data ?? []) as Course[];
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data } = await supabase.from("testimonials").select("*").order("sort_order");
  return (data ?? []) as Testimonial[];
}

export async function fetchProblemCategories(): Promise<ProblemCategory[]> {
  const { data } = await supabase.from("problem_categories").select("*").order("sort_order");
  return (data ?? []) as ProblemCategory[];
}

export async function fetchProblems(): Promise<Problem[]> {
  const { data } = await supabase
    .from("problems")
    .select("*")
    .order("category_id")
    .order("sort_order");
  return (data ?? []) as Problem[];
}

export async function fetchVideoTestimonials(): Promise<VideoTestimonial[]> {
  const { data } = await supabase.from("video_testimonials").select("*").order("sort_order");
  return (data ?? []) as VideoTestimonial[];
}

export async function fetchCertifications(): Promise<Certification[]> {
  const { data } = await supabase.from("certifications").select("*").order("sort_order");
  return (data ?? []) as Certification[];
}

export async function fetchSetting(key: string): Promise<string | null> {
  const { data } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value as string | undefined) ?? null;
}

export async function fetchSettings(keys: string[]): Promise<Record<string, string>> {
  const { data } = await supabase
    .from("site_settings")
    .select("key,value")
    .in("key", keys);
  const out: Record<string, string> = {};
  (data ?? []).forEach((row) => {
    out[row.key as string] = (row.value as string) ?? "";
  });
  return out;
}

export const SERVICES = [
  "Mindset Healing",
  "Ho'oponopono",
  "EFT",
  "Numerology",
  "Soul Awakening",
  "Chakra Healing",
  "Karmic Healing",
  "Heartfulness",
  "Yoga & Pranayama",
  "Manifestation",
];

/**
 * Convert a YouTube or Instagram URL to embed form (or return null if not embeddable).
 */
export function toEmbedUrl(url: string): { kind: "youtube" | "instagram" | "other"; src: string | null } {
  if (!url) return { kind: "other", src: null };
  // YouTube: watch?v=, youtu.be/, shorts/
  const yt =
    url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/i);
  if (yt) return { kind: "youtube", src: `https://www.youtube.com/embed/${yt[1]}` };

  // Instagram reel/post
  const ig = url.match(/instagram\.com\/(?:reel|p|tv)\/([\w-]+)/i);
  if (ig) return { kind: "instagram", src: `https://www.instagram.com/p/${ig[1]}/embed` };

  return { kind: "other", src: null };
}

import { supabase } from "@/integrations/supabase/client";

export type Course = {
  id: string;
  level: number;
  tier: string;
  name: string;
  duration: string;
  price: string;
  features: string[];
  whatsapp_message: string;
  sort_order: number;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string | null;
  message: string;
  rating: number;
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

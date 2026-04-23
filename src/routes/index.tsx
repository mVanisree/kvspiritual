import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  fetchAbout, fetchContact, fetchCourses, fetchProblemCategories, fetchProblems, fetchTestimonials,
  fetchVideoTestimonials, fetchCertifications, fetchSetting, fetchSettings, fetchProducts,
  type AboutContent, type ContactInfo, type Course, type Problem, type ProblemCategory, type Testimonial,
  type VideoTestimonial, type Certification, type Product,
} from "@/lib/queries";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Courses } from "@/components/site/Courses";
import { TrustBand } from "@/components/site/TrustBand";
import { Problems } from "@/components/site/Problems";
import { Services } from "@/components/site/Services";
import { Testimonials } from "@/components/site/Testimonials";
import { VideoTestimonials } from "@/components/site/VideoTestimonials";
import { Certifications } from "@/components/site/Certifications";
import { Products } from "@/components/site/Products";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { StickyPromoFooter, type StickyPromoConfig } from "@/components/site/StickyPromoFooter";

export const Route = createFileRoute("/")({
  component: Index,
});

const STICKY_KEYS = [
  "sticky_enabled",
  "sticky_program",
  "sticky_price",
  "sticky_end_at",
  "sticky_button_text",
  "sticky_button_link",
];

function Index() {
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [contact, setContact] = useState<ContactInfo | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [videos, setVideos] = useState<VideoTestimonial[]>([]);
  const [certs, setCerts] = useState<Certification[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [trustText, setTrustText] = useState<string | null>(null);
  const [sticky, setSticky] = useState<StickyPromoConfig | null>(null);

  useEffect(() => {
    Promise.all([
      fetchAbout(), fetchContact(), fetchCourses(),
      fetchTestimonials(), fetchProblemCategories(), fetchProblems(),
      fetchVideoTestimonials(), fetchCertifications(), fetchProducts(),
      fetchSetting("footer_trust_text"),
      fetchSettings(STICKY_KEYS),
    ]).then(([a, c, co, t, cat, p, v, ce, pr, ft, ss]) => {
      setAbout(a); setContact(c); setCourses(co);
      setTestimonials(t); setCategories(cat); setProblems(p);
      setVideos(v); setCerts(ce); setProducts(pr); setTrustText(ft);
      setSticky({
        enabled: (ss.sticky_enabled ?? "false").toLowerCase() === "true",
        program: ss.sticky_program ?? "",
        price: ss.sticky_price ?? "",
        endAt: ss.sticky_end_at ?? "",
        buttonText: ss.sticky_button_text ?? "Enroll Now",
        buttonLink: ss.sticky_button_link ?? "",
      });
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <About data={about} />
        <Courses courses={courses} contact={contact} />
        <TrustBand />
        <Problems categories={categories} problems={problems} />
        <Services />
        <Testimonials items={testimonials} />
        <VideoTestimonials items={videos} />
        <Products items={products} />
        <Certifications items={certs} />
        <Contact contact={contact} />
      </main>
      <Footer contact={contact} trustText={trustText} />
      <WhatsAppFloat number={contact?.whatsapp_number || "7036031795"} />
      {sticky && <StickyPromoFooter config={sticky} />}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, lazy, Suspense } from "react";
import {
  fetchAbout, fetchContact, fetchCourses, fetchProblemCategories, fetchProblems, fetchTestimonials,
  fetchVideoTestimonials, fetchCertifications, fetchSetting, fetchProducts,
  type AboutContent, type ContactInfo, type Course, type Problem, type ProblemCategory, type Testimonial,
  type VideoTestimonial, type Certification, type Product,
} from "@/lib/queries";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";

// Lazy-load below-the-fold sections to reduce initial JS and hydration work
const Courses = lazy(() => import("@/components/site/Courses").then(m => ({ default: m.Courses })));
const TrustBand = lazy(() => import("@/components/site/TrustBand").then(m => ({ default: m.TrustBand })));
const Problems = lazy(() => import("@/components/site/Problems").then(m => ({ default: m.Problems })));
const Services = lazy(() => import("@/components/site/Services").then(m => ({ default: m.Services })));
const Testimonials = lazy(() => import("@/components/site/Testimonials").then(m => ({ default: m.Testimonials })));
const VideoTestimonials = lazy(() => import("@/components/site/VideoTestimonials").then(m => ({ default: m.VideoTestimonials })));
const Certifications = lazy(() => import("@/components/site/Certifications").then(m => ({ default: m.Certifications })));
const Products = lazy(() => import("@/components/site/Products").then(m => ({ default: m.Products })));
const Contact = lazy(() => import("@/components/site/Contact").then(m => ({ default: m.Contact })));
const Footer = lazy(() => import("@/components/site/Footer").then(m => ({ default: m.Footer })));
const WhatsAppFloat = lazy(() => import("@/components/site/WhatsAppFloat").then(m => ({ default: m.WhatsAppFloat })));

export const Route = createFileRoute("/")({
  component: Index,
});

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

  useEffect(() => {
    Promise.all([
      fetchAbout(), fetchContact(), fetchCourses(),
      fetchTestimonials(), fetchProblemCategories(), fetchProblems(),
      fetchVideoTestimonials(), fetchCertifications(), fetchProducts(),
      fetchSetting("footer_trust_text"),
    ]).then(([a, c, co, t, cat, p, v, ce, pr, ft]) => {
      setAbout(a); setContact(c); setCourses(co);
      setTestimonials(t); setCategories(cat); setProblems(p);
      setVideos(v); setCerts(ce); setProducts(pr); setTrustText(ft);
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <About data={about} />
        <Suspense fallback={null}>
          <Courses courses={courses} contact={contact} />
          <TrustBand />
          <Problems categories={categories} problems={problems} />
          <Services />
          <Testimonials items={testimonials} />
          <VideoTestimonials items={videos} />
          <Products items={products} />
          <Certifications items={certs} />
          <Contact contact={contact} />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer contact={contact} trustText={trustText} />
        <WhatsAppFloat number={contact?.whatsapp_number || "7036031795"} />
      </Suspense>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  fetchAbout, fetchContact, fetchCourses, fetchProblemCategories, fetchProblems, fetchTestimonials,
  fetchVideoTestimonials, fetchCertifications, fetchSetting,
  type AboutContent, type ContactInfo, type Course, type Problem, type ProblemCategory, type Testimonial,
  type VideoTestimonial, type Certification,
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
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";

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
  const [trustText, setTrustText] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetchAbout(), fetchContact(), fetchCourses(),
      fetchTestimonials(), fetchProblemCategories(), fetchProblems(),
      fetchVideoTestimonials(), fetchCertifications(), fetchSetting("footer_trust_text"),
    ]).then(([a, c, co, t, cat, p, v, ce, ft]) => {
      setAbout(a); setContact(c); setCourses(co);
      setTestimonials(t); setCategories(cat); setProblems(p);
      setVideos(v); setCerts(ce); setTrustText(ft);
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
        <Certifications items={certs} />
        <Contact contact={contact} />
      </main>
      <Footer contact={contact} trustText={trustText} />
      <WhatsAppFloat number={contact?.whatsapp_number || "7036031795"} />
    </div>
  );
}

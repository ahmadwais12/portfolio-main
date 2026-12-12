import { lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PageLoader from "@/components/PageLoader";
import {
  HeroSkeleton,
  AboutSkeleton,
  SkillsSkeleton,
  ServicesSkeleton,
  ProjectsSkeleton,
  ResumeSkeleton,
  TestimonialsSkeleton,
  ContactSkeleton,
} from "@/components/Skeletons";

const TechMarquee = lazy(() => import("@/components/TechMarquee"));
const About = lazy(() => import("@/components/About"));
const Skills = lazy(() => import("@/components/Skills"));
const Services = lazy(() => import("@/components/Services"));
const Projects = lazy(() => import("@/components/Projects"));
const Resume = lazy(() => import("@/components/Resume"));
const Testimonials = lazy(() => import("@/components/Testimonials"));
const Contact = lazy(() => import("@/components/Contact"));
const Footer = lazy(() => import("@/components/Footer"));

const IndexSkeleton = () => (
  <>
    <HeroSkeleton />
    <AboutSkeleton />
    <SkillsSkeleton />
    <ServicesSkeleton />
    <ProjectsSkeleton />
    <ResumeSkeleton />
    <TestimonialsSkeleton />
    <ContactSkeleton />
  </>
);

const Index = () => (
  <div className="home-shell min-h-screen bg-background">
    <Navbar />
    <PageLoader skeleton={<IndexSkeleton />}>
      <Hero />
      <Suspense fallback={null}>
        <TechMarquee />
        <About preview />
        <Skills />
        <Services />
        <Projects limit={6} />
        <Resume />
        <Testimonials />
        <Contact />
        <Footer />
      </Suspense>
    </PageLoader>
  </div>
);

export default Index;

import { StrictMode, Suspense, lazy, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import AnalyticsTracker from "./analytics/AnalyticsTracker";
import SeoManager from "./analytics/SeoManager";
import SiteIntro from "./components/SiteIntro";
import "./index.css";

const Index = lazy(() => import("./pages/Index"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const SkillsPage = lazy(() => import("./pages/SkillsPage"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ResumePage = lazy(() => import("./pages/ResumePage"));
const TestimonialsPage = lazy(() => import("./pages/TestimonialsPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(() => import("./pages/dashboard/AdminLogin"));
const DashboardLayout = lazy(() => import("./pages/dashboard/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/dashboard/DashboardHome"));
const ProjectsManager = lazy(() => import("./pages/dashboard/ProjectsManager"));
const SkillsManager = lazy(() => import("./pages/dashboard/SkillsManager"));
const TestimonialsManager = lazy(() => import("./pages/dashboard/TestimonialsManager"));
const ServicesManager = lazy(() => import("./pages/dashboard/ServicesManager"));
const ProfileManager = lazy(() => import("./pages/dashboard/ProfileManager"));
const UsersManager = lazy(() => import("./pages/dashboard/UsersManager"));
const AboutManager = lazy(() => import("./pages/dashboard/AboutManager"));
const ResumeManager = lazy(() => import("./pages/dashboard/ResumeManager"));
const SocialManager = lazy(() => import("./pages/dashboard/SocialManager"));
const HeroManager = lazy(() => import("./pages/dashboard/HeroManager"));
const AnalyticsDashboard = lazy(() => import("./pages/dashboard/AnalyticsDashboard"));
const SiteManagement = lazy(() => import("./pages/dashboard/SiteManagement"));
const ContactMailManager = lazy(() => import("./pages/dashboard/ContactMailManager"));
const FloatingWhatsApp = lazy(() => import("./components/FloatingWhatsApp"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const RouteFallback = () => (
  <div className="flex min-h-[40vh] items-center justify-center bg-background">
    <div className="h-8 w-8 rounded-full border-2 border-foreground/15 border-t-foreground animate-spin" />
  </div>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <AnalyticsTracker />
            <SeoManager />
            <SiteIntro />
            <Suspense fallback={null}>
              <FloatingWhatsApp />
            </Suspense>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/skills" element={<SkillsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/projects/:projectId" element={<ProjectsPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/testimonials" element={<TestimonialsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin" element={<AdminLogin onLogin={() => { window.location.href = "/dashboard"; }} />} />
                <Route path="/dashboard" element={<DashboardLayout />}>
                  <Route index element={<DashboardHome />} />
                  <Route path="projects" element={<ProjectsManager />} />
                  <Route path="skills" element={<SkillsManager />} />
                  <Route path="testimonials" element={<TestimonialsManager />} />
                  <Route path="services" element={<ServicesManager />} />
                  <Route path="profile" element={<ProfileManager />} />
                  <Route path="users" element={<UsersManager />} />
                  <Route path="site" element={<SiteManagement />} />
                  <Route path="contact-mail" element={<ContactMailManager />} />
                  <Route path="analytics" element={<AnalyticsDashboard />} />
                  <Route path="about" element={<AboutManager />} />
                  <Route path="hero" element={<HeroManager />} />
                  <Route path="resume" element={<ResumeManager />} />
                  <Route path="social" element={<SocialManager />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
);

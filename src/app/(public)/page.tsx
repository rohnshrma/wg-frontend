import HeroSection from "@/components/home/HeroSection";
import StatsCounter from "@/components/home/StatsCounter";
import WhoItsFor from "@/components/home/WhoItsFor";
import FeaturedCourses from "@/components/home/FeaturedCourses";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import TestimonialsCarousel from "@/components/home/TestimonialsCarousel";
import NextSteps from "@/components/home/NextSteps";
import HomeFAQ from "@/components/home/HomeFAQ";
import InquiryPopup from "@/components/popups/InquiryPopup";
import ExitIntentPopup from "@/components/popups/ExitIntentPopup";
import { getCourses } from "@/lib/courses";
import { getTestimonials } from "@/lib/testimonials";

// Lives inside the (public) route group specifically so it shares the same
// persisted Navbar/Footer instance as every other public page — it used to
// render its own separate <Navbar> at app/page.tsx, which meant navigating
// Home -> any other page unmounted one Navbar and mounted a different one.
// That broke the animated underline's layoutId shared-element transition
// (framer-motion can't smoothly bridge two different component instances
// the way it does between pages that share one), which is what caused the
// "weird" underline behavior specifically on the Home <-> About transition.
export default async function HomePage() {
  const [featuredCourses, testimonials] = await Promise.all([
    getCourses({ featured: true }),
    getTestimonials(),
  ]);

  return (
    <>
      <HeroSection />
      {/* Section order follows the sequence a prospective student actually
          decides in: is this relevant to me, is it real, what will I learn,
          how are the hours spent, why here, who says so, what happens if I
          fill the form in. Social proof appears twice (the stats band under
          the hero, testimonials before the close) because drop-off happens
          at each decision point, not just the first. The page closes on the
          Footer's own CTA banner rather than a homepage-specific one. */}
      <StatsCounter />
      <WhoItsFor />
      <FeaturedCourses courses={featuredCourses} />
      <HowItWorks />
      <WhyChooseUs />
      <TestimonialsCarousel testimonials={testimonials} />
      <NextSteps />
      <HomeFAQ />
      <InquiryPopup />
      <ExitIntentPopup />
    </>
  );
}

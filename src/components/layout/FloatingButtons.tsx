"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Phone, X, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

// Routes with their own floating WhatsApp button and sticky CTA (the Data
// Analytics page, copied from the webigeeks.in landing page). Showing these
// too would stack two WhatsApp buttons and cover the page's sticky pill.
const HIDDEN_ON: string[] = ["/data-analytics-course-gurugram"];

export default function FloatingButtons() {
  const pathname = usePathname();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsapp.replace(
    /[^0-9]/g,
    ""
  )}?text=${encodeURIComponent(
    "Hi! I'm interested in your courses. Please share more details."
  )}`;

  if (HIDDEN_ON.includes(pathname)) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col-reverse items-center gap-4">
      {/* WhatsApp — bottom of the stack */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-110 transition-transform"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
        {/* Pulse ring */}
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20 pointer-events-none" />
      </a>

      {/* Call — middle of the stack */}
      <a
        href={`tel:${siteConfig.contact.phone}`}
        className="w-14 h-14 rounded-full bg-secondary text-white shadow-xl flex items-center justify-center hover:scale-110 transition-transform"
        aria-label="Call us"
      >
        <Phone className="w-6 h-6" />
      </a>

      {/* Scroll to Top — top of the stack */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 10 }}
            onClick={scrollToTop}
            className="w-14 h-14 rounded-full bg-white shadow-xl border border-border flex items-center justify-center hover:scale-110 transition-all text-text-secondary hover:text-primary"
            aria-label="Scroll to top"
          >
            <ChevronUp className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

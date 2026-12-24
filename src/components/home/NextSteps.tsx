import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

// Placed after the testimonials and before the FAQ: by this point the visitor
// has decided whether they believe us, and the only question left is what
// happens if they fill the form in. Naming the four steps removes the "am I
// committing to something?" hesitation that stops people clicking.
const steps = [
  {
    title: "Book a demo",
    body: "Tell us which course you are considering. The demo costs nothing and you are not enrolled by attending one.",
  },
  {
    title: "We call you back",
    body: "Within 30 minutes, in working hours. Fees, timings and which batch suits you, on that call.",
  },
  {
    title: "Pick your batch",
    body: "Morning, afternoon or weekend. Online, or at the Sector-14 campus.",
  },
  {
    title: "Start",
    body: "You join a batch of at most fifteen, with the trainer who took your demo.",
  },
];

export default function NextSteps() {
  return (
    <section className="section-padding bg-primary-50/40">
      <div className="container-custom">
        <div className="max-w-2xl mb-12">
          <h2 className="heading-section text-text-primary mb-4">
            Four steps to your <span className="gradient-text">first class</span>
          </h2>
          <p className="text-text-secondary text-lg leading-relaxed">
            No application, no entrance test.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="relative p-6 rounded-xl bg-white border border-border"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full gradient-primary text-white text-sm font-bold mb-4">
                {i + 1}
              </span>
              <h3 className="text-base font-bold text-text-primary mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {step.body}
              </p>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="group px-7 py-3.5 rounded-xl gradient-accent text-white font-bold text-base shadow-lg hover:shadow-glow-accent transition-all duration-300 inline-flex items-center gap-2"
          >
            Book a free demo
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a
            href={`tel:${siteConfig.contact.phone.replace(/\s+/g, "")}`}
            className="px-7 py-3.5 rounded-xl border border-border bg-white text-text-primary font-semibold text-base hover:border-primary/30 transition-colors inline-flex items-center gap-2"
          >
            <Phone className="w-5 h-5 text-primary" />
            {siteConfig.contact.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

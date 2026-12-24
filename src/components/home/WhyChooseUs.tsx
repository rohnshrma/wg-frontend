"use client";

import { motion } from "framer-motion";
import { Award, Monitor, Clock, Target, Users } from "lucide-react";

// Five, not eight. The earlier grid repeated itself (career guidance and
// internship assistance listed the same three services; "practical training",
// "industry projects" and "AI curriculum" all said the course is hands-on),
// and a padded list reads as padding. What a batch actually involves now
// lives in HowItWorks; these are the things a visitor can't get elsewhere in
// Gurugram at the same price.
const features = [
  {
    icon: Users,
    title: "Fifteen to a batch",
    description:
      "Small enough that the trainer knows where you are stuck before you put your hand up. We run more batches rather than bigger ones.",
    color: "from-primary to-primary-dark",
  },
  {
    icon: Award,
    title: "One trainer, reachable",
    description:
      "You get your trainer's number, and they are the person who answers. Nobody routes you to a support queue.",
    color: "from-accent to-accent-warm",
  },
  {
    icon: Monitor,
    title: "Online or at the campus",
    description:
      "Same trainers, same curriculum, same recordings. Switch between the two mid-course if your schedule changes.",
    color: "from-sky-500 to-blue-600",
  },
  {
    icon: Clock,
    title: "Batches that fit a working week",
    description:
      "Morning, afternoon and weekend slots. Tell us your hours on the demo call and we will tell you which batches are open.",
    color: "from-secondary to-secondary-dark",
  },
  {
    icon: Target,
    title: "Help with the job hunt",
    description:
      "Resume review, mock interviews, LinkedIn, and introductions to the companies we already know. We do not promise a placement.",
    color: "from-success to-emerald-600",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function WhyChooseUs() {
  return (
    <section className="section-padding bg-white relative overflow-hidden">
      {/* Subtle background patterns */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full blur-[60px]" />

      <div className="container-custom relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="heading-section text-text-primary mb-4">
            Why students pick{" "}
            <span className="gradient-text">WebiGeeks</span>
          </h2>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Five things we get asked about on almost every demo call.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              className="group relative p-6 rounded-xl border border-border bg-white hover:border-primary/20 card-hover cursor-default"
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-md group-hover:shadow-lg transition-shadow`}
              >
                <feature.icon className="w-6 h-6 text-white" />
              </div>

              <h3 className="text-base font-bold text-text-primary mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {feature.description}
              </p>

              {/* Hover glow */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/0 to-primary/0 group-hover:from-primary/[0.02] group-hover:to-secondary/[0.02] transition-all duration-500" />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

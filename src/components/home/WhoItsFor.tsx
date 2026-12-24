"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { GraduationCap, Briefcase, Rocket, Users, ArrowRight } from "lucide-react";

// Audience segmentation sits high on the page on purpose: a visitor who can't
// find themselves in the first screenful leaves before reading the course
// list. Each card names the situation in the reader's own words, then the one
// thing that changes for them.
const audiences = [
  {
    icon: GraduationCap,
    title: "Still in school or college",
    body: "Learn a stack your syllabus doesn't cover. Evening and weekend batches run around college hours.",
    color: "from-primary to-primary-dark",
  },
  {
    icon: Rocket,
    title: "Final year or just graduated",
    body: "Walk out with two or three projects you can open on a laptop and talk through in an interview.",
    color: "from-accent to-accent-warm",
  },
  {
    icon: Briefcase,
    title: "Working, and short on time",
    body: "Morning and weekend batches, plus recordings of every class, so you don't have to spend leave on this.",
    color: "from-secondary to-secondary-dark",
  },
  {
    icon: Users,
    title: "Changing careers",
    body: "Start from zero. We assume you have never written a line of code, and the first weeks are built for that.",
    color: "from-success to-emerald-600",
  },
];

const container = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const card = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function WhoItsFor() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-12"
        >
          <h2 className="heading-section text-text-primary mb-4">
            Studying, working, or{" "}
            <span className="gradient-text">starting over?</span>
          </h2>
          <p className="text-text-secondary text-lg leading-relaxed">
            Most of our students are doing something else at the same time.
            Batches are scheduled around that.
          </p>
        </motion.div>

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {audiences.map((a) => (
            <motion.div
              key={a.title}
              variants={card}
              className="group p-6 rounded-xl border border-border bg-white hover:border-primary/20 card-hover"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-4 shadow-md group-hover:shadow-lg transition-shadow`}
              >
                <a.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-base font-bold text-text-primary mb-2">
                {a.title}
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                {a.body}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 text-sm text-text-muted"
        >
          Not sure where you fit?{" "}
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-primary-dark transition-colors"
          >
            Ask us
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.p>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, BookOpen, Award } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useActiveCourseTitles } from "@/hooks/useActiveCourseTitles";

function AnimatedNumber({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    // `value` can arrive late (the course count is fetched), so re-arm on
    // every change — otherwise the counter stays stuck on the stale number.
    hasAnimated.current = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const duration = 2000;
          const steps = 60;
          const increment = value / steps;
          let current = 0;
          timer = setInterval(() => {
            current += increment;
            if (current >= value) {
              setCount(value);
              clearInterval(timer);
            } else {
              setCount(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [value]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

export default function StatsCounter() {
  // Courses Offered is derived from the real, live-fetched course count
  // (see useActiveCourseTitles) rather than a hardcoded number that drifts
  // as courses are added/removed via the admin CMS.
  const courseTitles = useActiveCourseTitles();
  const stats = [
    { icon: GraduationCap, value: siteConfig.stats.batchesCompleted, suffix: "+", label: "Batches taught" },
    { icon: BookOpen, value: courseTitles.length, suffix: "+", label: "Courses running" },
    { icon: Award, value: siteConfig.stats.yearsExperience, suffix: "+", label: "Years teaching" },
  ];

  return (
    <section className="py-16 gradient-primary relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-dot-pattern" />
      </div>

      <div className="container-custom relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-3 gap-8"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                <stat.icon className="w-7 h-7 text-white" />
              </div>
              <p className="heading-section text-white mb-1">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="text-sm text-white/60 font-medium">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

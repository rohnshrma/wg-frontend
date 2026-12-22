import type { CurriculumModule } from "@/types/course";

// The admin course editor shows the curriculum as a plain-text outline:
//
//   Excel for Analysis
//   - Formulas and functions
//   - Pivot tables
//
//   SQL
//   - SELECT, WHERE, ORDER BY
//
// A line that starts with a bullet (-, *, •, –), a sub-number (1.1, 2.3) or
// indentation is a subtopic of the topic above it. Any other line starts a
// new topic. Blank lines are ignored. This is also the format a syllabus
// copied out of a PDF or Word file usually lands in.

const BULLET = /^(?:[-*•–·▪◦]|\d+\.\d+[.)]?|[a-z][.)])\s+/i;

export function parseOutline(text: string): CurriculumModule[] {
  const modules: CurriculumModule[] = [];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const indented = /^\s+/.test(raw);
    const line = raw.trim();
    const isSubtopic = (indented || BULLET.test(line)) && modules.length > 0;
    if (isSubtopic) {
      const topic = line.replace(BULLET, "").trim();
      if (topic) modules[modules.length - 1].topics.push(topic);
    } else {
      // "Module 3: SQL" and "3. SQL" both become "SQL"; the order already numbers them.
      const title = line.replace(BULLET, "").replace(/^(?:module|unit|chapter|week)\s*\d+\s*[:.\-–]\s*/i, "").replace(/^\d+[.)]\s+/, "").trim();
      if (title) modules.push({ moduleTitle: title, topics: [] });
    }
  }
  return modules;
}

export function formatOutline(modules: CurriculumModule[] | undefined): string {
  return (modules ?? [])
    .map((m) => [m.moduleTitle, ...(m.topics ?? []).map((t) => `- ${t}`)].join("\n"))
    .join("\n\n");
}

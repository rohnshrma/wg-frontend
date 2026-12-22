import { describe, expect, it } from "vitest";
import { formatOutline, parseOutline } from "@/lib/curriculumOutline";

describe("curriculum outline", () => {
  it("reads topics and their bulleted subtopics", () => {
    const modules = parseOutline(`Excel for Analysis
- Formulas and functions
* Pivot tables
• Charts

SQL
  SELECT, WHERE, ORDER BY
1.2 Joins`);
    expect(modules).toEqual([
      { moduleTitle: "Excel for Analysis", topics: ["Formulas and functions", "Pivot tables", "Charts"] },
      { moduleTitle: "SQL", topics: ["SELECT, WHERE, ORDER BY", "Joins"] },
    ]);
  });

  it("drops 'Module 3:' and '3.' prefixes from topic names", () => {
    expect(parseOutline("Module 3: Python\n- Pandas\n4. Power BI\n- DAX").map((m) => m.moduleTitle)).toEqual(["Python", "Power BI"]);
  });

  it("treats a bullet before any topic as a topic", () => {
    expect(parseOutline("- Intro\n- Setup")).toEqual([{ moduleTitle: "Intro", topics: ["Setup"] }]);
  });

  it("round-trips through the editor format", () => {
    const modules = [
      { moduleTitle: "Excel", topics: ["Formulas", "Pivot tables"] },
      { moduleTitle: "Tableau", topics: [] },
    ];
    expect(parseOutline(formatOutline(modules))).toEqual(modules);
  });
});

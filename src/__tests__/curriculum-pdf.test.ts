import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { curriculumFromItems, readPdfItems, type PdfTextItem } from "@/lib/curriculumPdf";

const fromPdf = async (name: string) =>
  curriculumFromItems(await readPdfItems(pdfjs, new Uint8Array(readFileSync(join("public", "downloads", name)))));

describe("curriculum from the real PDFs", () => {
  it("Data Analytics: 10 topics, two-column bullets joined back up", async () => {
    const modules = await fromPdf("data-analytics-curriculum.pdf");
    expect(modules.map((m) => m.moduleTitle)).toEqual([
      "Excel: Interface, Formulas, PivotTables & AI",
      "SQL: Foundations to Window Functions",
      "Python Core Programming",
      "Pandas: Data Handling & Preprocessing",
      "EDA & Matplotlib Visualisation",
      "NumPy, Seaborn & Statistical Analysis",
      "Real-World Projects & Portfolio",
      "Power BI: From Data to Decisions",
      "Tableau: Interactive Data Storytelling",
      "MongoDB: NoSQL for Modern Analytics",
    ]);
    expect(modules[0].topics).toEqual([
      "Navigate Excel: workbooks, worksheets, cells, named ranges",
      "Formulas: SUM, SUMIF, AVERAGE, COUNT, IF, AND, OR, IFS, SWITCH",
      "Text Functions: LEFT, RIGHT, MID, LEN, TRIM, CONCATENATE",
      "VLOOKUP, HLOOKUP, INDEX + MATCH, XLOOKUP",
      "Array formulas, FILTER, SORT, UNIQUE (dynamic arrays)",
      "Data cleaning: duplicates, Text-to-Columns, conditional formatting",
      "Charts: bar, column, line, pie, scatter, combo charts",
      "PivotTables & PivotCharts: slicers, calculated fields",
      "50+ keyboard shortcuts, Flash Fill, Power Query, AI/Copilot features",
    ]);
    // "Projects" and "Tools & technologies" come after the curriculum and are left out.
    expect(modules.flatMap((m) => m.topics)).not.toContain("GitHub portfolio");
    expect(modules[2].topics).toContain("map(), filter(), lambda expressions");
    expect(modules[7].topics).toContain("Connect to Excel, SQL, Web, APIs; Power Query Editor");
    expect(modules.reduce((n, m) => n + m.topics.length, 0)).toBe(69);
  });

  it("MERN: reads every topic", async () => {
    const modules = await fromPdf("mern-stack-curriculum.pdf");
    expect(modules).toHaveLength(13);
    expect(modules[0].moduleTitle).toBe("HTML5: The Backbone of the Web");
    expect(modules[12].moduleTitle).toBe("Deployment: Taking Your App Live");
    const all = modules.flatMap((m) => m.topics);
    // Bullets that start lowercase are kept apart from the bullet above them...
    expect(all).toContain("useState, useEffect, useContext, useRef, useMemo, useCallback");
    expect(all).toContain("npm ecosystem: package.json, local vs global packages");
    expect(all).toContain(".gitignore, GitHub Actions basics, SSH key setup");
    // ...while real wraps are joined, including a short capitalised leftover.
    expect(all).toContain("Installing Bootstrap (CDN & npm), the 12-column Grid System");
    expect(all).toContain("Flexbox — complete mastery, CSS Grid — 2D layout system");
  });
});

describe("curriculumFromItems", () => {
  it("falls back to the outline rules for a plain single-size list", () => {
    const items: PdfTextItem[] = ["Excel", "- Formulas", "- Pivot tables", "SQL", "- Joins"].map((text, i) => ({
      page: 1, x: 50, y: 700 - i * 14, width: 100, size: 10, text,
    }));
    expect(curriculumFromItems(items)).toEqual([
      { moduleTitle: "Excel", topics: ["Formulas", "Pivot tables"] },
      { moduleTitle: "SQL", topics: ["Joins"] },
    ]);
  });

  it("returns nothing for a PDF with no text (a scan)", () => {
    expect(curriculumFromItems([])).toEqual([]);
  });
});

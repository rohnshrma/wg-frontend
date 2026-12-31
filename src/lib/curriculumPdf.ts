import type { CurriculumModule } from "@/types/course";
import { parseOutline } from "@/lib/curriculumOutline";

// Reads topics and subtopics out of a curriculum PDF, in the browser, for the
// admin course editor. Nothing is uploaded: the admin checks the result in the
// Curriculum box and saves the course as usual.
//
// PDFs carry positioned pieces of text, not structure, so this works from
// layout:
//   - Topics are the lines in the most common heading size, i.e. the most
//     common text size bigger than the body text ("01 Excel: ..." in our PDFs).
//   - Lines in an even bigger size are section headings ("Projects", "Tools")
//     and end the curriculum part, so their lists aren't taken as subtopics.
//   - Under a topic, subtopics can sit in two columns; each column is read top
//     to bottom, left column first.
//   - A bullet that wraps onto a second line is joined back up. The bullet
//     dots are drawn shapes, not text, and the line spacing is the same for a
//     wrap and a new bullet, so the join is decided from the wording and the
//     line widths (see isContinuation).
// A PDF with only one text size (a plain list) falls back to the same outline
// rules as the pasted-text box.

export interface PdfTextItem {
  page: number;
  x: number;
  y: number; // PDF coordinates: larger is higher on the page
  width: number;
  size: number;
  text: string;
}

type Line = PdfTextItem;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Pieces of text on the same baseline and close together become one line; a wide gap starts another column. */
export function groupLines(items: PdfTextItem[]): Line[] {
  const sorted = items
    .filter((i) => i.text.trim())
    .sort((a, b) => a.page - b.page || b.y - a.y || a.x - b.x);
  const lines: Line[] = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    const sameRow = last && last.page === item.page && Math.abs(last.y - item.y) < Math.max(2, item.size * 0.3);
    const gap = last ? item.x - (last.x + last.width) : Infinity;
    if (sameRow && gap < 12) {
      const glue = gap > 1.5 && !last.text.endsWith(" ") && !item.text.startsWith(" ") ? " " : "";
      last.text += glue + item.text;
      last.width = item.x + item.width - last.x;
      last.size = Math.max(last.size, item.size);
    } else {
      lines.push({ ...item });
    }
  }
  return lines.map((l) => ({ ...l, text: l.text.replace(/\s+/g, " ").trim(), size: round1(l.size) }));
}

function mostCommon(values: number[], weight: (v: number, i: number) => number = () => 1): number | null {
  const counts = new Map<number, number>();
  values.forEach((v, i) => counts.set(v, (counts.get(v) ?? 0) + weight(v, i)));
  let best: number | null = null;
  for (const [v, c] of counts) {
    if (best === null || c > counts.get(best)! || (c === counts.get(best)! && v < best)) best = v;
  }
  return best;
}

const words = (s: string) => s.split(/\s+/).filter(Boolean);
const unbalanced = (s: string) => (s.match(/\(/g)?.length ?? 0) > (s.match(/\)/g)?.length ?? 0);

/**
 * Is `cur` the wrapped second line of the bullet on `prev`? A wrap needs a
 * line that was nearly full (the first word of `cur` would not have fitted on
 * it) plus a sign in the wording that the sentence carries on.
 */
function isContinuation(prev: Line, cur: Line, columnWidth: number): boolean {
  const firstWord = words(cur.text)[0] ?? "";
  const firstWordWidth = cur.text.length ? (cur.width * firstWord.length) / cur.text.length : 0;
  const prevWasFull = prev.width + firstWordWidth >= columnWidth * 0.92;
  if (!prevWasFull) return false;

  const carriesOn =
    /[,&(/+:;\-–—]$/.test(prev.text) ||
    /\b(vs|and|or|with|of|to|for|the|a|an|in|on|from|into|via|using)$/i.test(prev.text) ||
    unbalanced(prev.text);
  // A lowercase start ("markup", "charts, box plots") is a wrap only when it is
  // a short leftover; a long lowercase line ("useState, useEffect, ...",
  // "npm ecosystem: ...") is a bullet of its own that happens to start lowercase.
  const startsMidSentence = /^[a-z&)(.,;]/.test(cur.text) && words(cur.text).length <= 3;
  // "Power Query" / "Editor": a one or two word leftover, not a new "Topic: detail" bullet.
  const shortLeftover = words(cur.text).length <= 2 && !cur.text.includes(":");
  return carriesOn || startsMidSentence || shortLeftover;
}

function joinWrapped(prev: string, cur: string): string {
  // "e-" + "commerce" -> "e-commerce"; a spaced dash stays spaced.
  if (/[a-z]-$/i.test(prev)) return prev + cur;
  return `${prev} ${cur}`;
}

function cleanTopicTitle(text: string): string {
  return text
    .replace(/^(?:module|unit|chapter|week|section)\s*\d+\s*[:.\-–]?\s*/i, "")
    .replace(/^\d{1,2}\s*[.):\-–]?\s*(?=\S)/, "")
    .trim();
}

/** Turns positioned PDF text into topics with subtopics. */
export function curriculumFromItems(items: PdfTextItem[]): CurriculumModule[] {
  const lines = groupLines(items);
  if (lines.length === 0) return [];

  const bodySize = mostCommon(
    lines.map((l) => l.size),
    (_, i) => lines[i].text.length
  )!;
  const headingLines = lines.filter((l) => l.size > bodySize + 0.5);
  // The topic size is the heading size whose lines are followed straight away
  // by body text. Counting lines alone would pick sizes used for cover details
  // or a "Projects" list, which are followed by more of the same size.
  const isBody = (l: Line | undefined) => !!l && Math.abs(l.size - bodySize) <= 0.3;
  const leadsIntoBody = headingLines.filter((l) => isBody(lines[lines.indexOf(l) + 1]));
  const topicSize = mostCommon(leadsIntoBody.map((l) => l.size));

  // One text size only (or no repeated heading size): treat it as a plain outline.
  if (topicSize === null || leadsIntoBody.filter((l) => l.size === topicSize).length < 2) {
    return parseOutline(lines.map((l) => l.text).join("\n"));
  }

  type Block = { title: string; titleLine: Line; body: Line[] };
  const blocks: Block[] = [];
  let current: Block | null = null;
  for (const line of lines) {
    if (line.size === topicSize) {
      // A long topic title can wrap onto a second line in the same size.
      const prevTitle = current?.titleLine;
      if (current && current.body.length === 0 && prevTitle && prevTitle.page === line.page && prevTitle.y - line.y < line.size * 2) {
        current.title = `${current.title} ${line.text}`;
        current.titleLine = line;
        continue;
      }
      current = { title: line.text, titleLine: line, body: [] };
      blocks.push(current);
    } else if (line.size > topicSize) {
      current = null; // "Projects", "Tools & technologies": not part of the curriculum
    } else if (current && Math.abs(line.size - bodySize) <= 1) {
      current.body.push(line);
    }
  }

  return blocks
    .map((block) => {
      // Columns: lines starting within 25pt of each other.
      const columns: Line[][] = [];
      for (const line of [...block.body].sort((a, b) => a.x - b.x)) {
        const col = columns.find((c) => Math.abs(c[0].x - line.x) < 25);
        if (col) col.push(line);
        else columns.push([line]);
      }
      const topics: string[] = [];
      for (const col of columns) {
        col.sort((a, b) => a.page - b.page || b.y - a.y);
        const width = Math.max(...col.map((l) => l.width));
        let prev: Line | null = null;
        for (const line of col) {
          if (prev && isContinuation(prev, line, width)) {
            topics[topics.length - 1] = joinWrapped(topics[topics.length - 1], line.text);
          } else {
            topics.push(line.text);
          }
          prev = line;
        }
      }
      return {
        moduleTitle: cleanTopicTitle(block.title),
        topics: topics.map((t) => t.replace(/^[-*•–·▪◦]\s*/, "").trim()).filter(Boolean),
      };
    })
    .filter((m) => m.moduleTitle);
}

type PdfJs = typeof import("pdfjs-dist");

/** Positioned text from every page of a PDF. `pdfjs` is passed in so tests can use the Node build. */
export async function readPdfItems(pdfjs: Pick<PdfJs, "getDocument">, data: ArrayBuffer | Uint8Array): Promise<PdfTextItem[]> {
  const doc = await pdfjs.getDocument({ data: data instanceof Uint8Array ? data : new Uint8Array(data), verbosity: 0 }).promise;
  const items: PdfTextItem[] = [];
  try {
    for (let page = 1; page <= doc.numPages; page++) {
      const content = await (await doc.getPage(page)).getTextContent();
      for (const raw of content.items) {
        if (!("str" in raw) || !raw.str.trim()) continue;
        const [a, b, , d, x, y] = raw.transform as number[];
        items.push({ page, x, y, width: raw.width, size: Math.hypot(b, d) || Math.abs(a), text: raw.str });
      }
    }
  } finally {
    await doc.destroy();
  }
  return items;
}

/**
 * Browser entry point: a picked PDF file to topics and subtopics. pdf.js runs
 * on the page itself (its worker code loaded as a module) rather than in a
 * separate worker file, so there is no worker URL for the bundler to resolve;
 * a curriculum PDF is a few pages, so this is quick.
 */
export async function extractCurriculumFromPdf(file: File): Promise<CurriculumModule[]> {
  const pdfjs = await import("pdfjs-dist");
  const g = globalThis as { pdfjsWorker?: unknown };
  if (!g.pdfjsWorker) g.pdfjsWorker = await import("pdfjs-dist/build/pdf.worker.min.mjs");
  return curriculumFromItems(await readPdfItems(pdfjs, await file.arrayBuffer()));
}

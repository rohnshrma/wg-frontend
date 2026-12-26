// pdf.js's worker bundle ships without type declarations. It is imported only
// so pdf.js can run on the page instead of in a separate worker (see
// lib/curriculumPdf.ts); nothing is read from it directly.
declare module "pdfjs-dist/build/pdf.worker.min.mjs" {
  export const WorkerMessageHandler: unknown;
}

"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, FileUp, ListChecks, Save, Undo2 } from "lucide-react";
import api from "@/lib/api";
import DocumentUploadField from "@/components/forms/DocumentUploadField";
import type { Course } from "@/types/course";
import { formatOutline, parseOutline } from "@/lib/curriculumOutline";

type CourseFormValues = {
  title: string;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  mode: "online" | "offline" | "hybrid";
  level: "beginner" | "intermediate" | "advanced";
  fees: string;
  technologies: string;
  thumbnailUrl: string;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: string;
  curriculum: string;
};

const toFormValues = (course?: Course | null): CourseFormValues => ({
  title: course?.title || "",
  shortDescription: course?.shortDescription || "",
  fullDescription: course?.fullDescription || "",
  duration: course?.duration || "",
  mode: course?.mode || "hybrid",
  level: course?.level || "beginner",
  fees: course?.fees?.toString() || "",
  technologies: course?.technologies?.join(", ") || "",
  thumbnailUrl: course?.thumbnailUrl || "",
  isFeatured: course?.isFeatured ?? false,
  isActive: course?.isActive ?? true,
  displayOrder: course?.displayOrder?.toString() || "0",
  curriculum: formatOutline(course?.curriculum),
});

export default function CourseForm({ course }: { course?: Course | null }) {
  const router = useRouter();
  const [values, setValues] = useState<CourseFormValues>(toFormValues(course));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  // Curriculum PDF import: read in the browser, shown in the box for checking before Save.
  const pdfInput = useRef<HTMLInputElement>(null);
  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [pdfNote, setPdfNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [curriculumBeforePdf, setCurriculumBeforePdf] = useState<string | null>(null);

  const update = <K extends keyof CourseFormValues>(key: K, value: CourseFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const readCurriculumPdf = async (file: File) => {
    setPdfNote(null);
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setPdfNote({ ok: false, text: "That isn't a PDF. Choose the curriculum PDF file." });
      return;
    }
    setIsReadingPdf(true);
    try {
      // Loaded only when used, so the PDF reader isn't part of every admin page.
      const { extractCurriculumFromPdf } = await import("@/lib/curriculumPdf");
      const modules = await extractCurriculumFromPdf(file);
      const subtopics = modules.reduce((n, m) => n + m.topics.length, 0);
      if (modules.length === 0 || subtopics === 0) {
        setPdfNote({
          ok: false,
          text: "Couldn't find topics in that PDF. If it's a scanned image there's no text to read; type or paste the topics instead.",
        });
        return;
      }
      setCurriculumBeforePdf(values.curriculum);
      update("curriculum", formatOutline(modules));
      setPdfNote({
        ok: true,
        text: `Read ${modules.length} topics and ${subtopics} subtopics from ${file.name}. Check them below, fix anything that's off, then save the course.`,
      });
    } catch {
      setPdfNote({ ok: false, text: "Couldn't read that PDF. It may be damaged or password-protected." });
    } finally {
      setIsReadingPdf(false);
      if (pdfInput.current) pdfInput.current.value = "";
    }
  };

  const undoPdf = () => {
    if (curriculumBeforePdf === null) return;
    update("curriculum", curriculumBeforePdf);
    setCurriculumBeforePdf(null);
    setPdfNote(null);
  };

  const parsedCurriculum = parseOutline(values.curriculum);
  const subtopicCount = parsedCurriculum.reduce((n, m) => n + m.topics.length, 0);

  const inputClass = "w-full px-4 py-2.5 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary";

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    const payload = {
      title: values.title,
      shortDescription: values.shortDescription,
      fullDescription: values.fullDescription,
      duration: values.duration,
      mode: values.mode,
      level: values.level,
      fees: Number(values.fees),
      technologies: values.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      thumbnailUrl: values.thumbnailUrl,
      isFeatured: values.isFeatured,
      isActive: values.isActive,
      displayOrder: Number(values.displayOrder) || 0,
      curriculum: parsedCurriculum,
    };

    try {
      if (course) {
        await api.put(`/courses/${course._id}`, payload);
      } else {
        await api.post("/courses", payload);
      }
      router.push("/admin/courses");
      router.refresh();
    } catch (err: any) {
      setError(err.response?.data?.message || "Could not save course");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {error && <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-destructive-light text-destructive text-sm"><AlertCircle className="w-4 h-4" /> {error}</div>}

      <div className="bg-white rounded-xl border border-border p-6 space-y-4">
        <h3 className="font-bold text-text-primary">Basic Details</h3>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Title *</label>
          <input required value={values.title} onChange={(e) => update("title", e.target.value)} className={inputClass} placeholder="e.g. Full Stack / MERN Stack Development" />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Short Description * (max 200 chars)</label>
          <textarea required maxLength={200} rows={2} value={values.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} className={`${inputClass} resize-none`} />
        </div>
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">Full Description *</label>
          <textarea required rows={4} value={values.fullDescription} onChange={(e) => update("fullDescription", e.target.value)} className={`${inputClass} resize-none`} />
        </div>
        <DocumentUploadField
          label="Thumbnail Image"
          value={values.thumbnailUrl}
          onChange={(url) => update("thumbnailUrl", url)}
          uploadType="image"
          folder="webigeeks/courses"
          accept="image/jpeg,image/png,image/webp"
        />
      </div>

      <div className="bg-white rounded-xl border border-border p-6 space-y-4">
        <h3 className="font-bold text-text-primary">Details</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Duration *</label>
            <input required value={values.duration} onChange={(e) => update("duration", e.target.value)} className={inputClass} placeholder="e.g. 3 Months" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Fees (₹) *</label>
            <input required type="number" min={0} value={values.fees} onChange={(e) => update("fees", e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Mode *</label>
            <select value={values.mode} onChange={(e) => update("mode", e.target.value as CourseFormValues["mode"])} className={inputClass}>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Level *</label>
            <select value={values.level} onChange={(e) => update("level", e.target.value as CourseFormValues["level"])} className={inputClass}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-text-secondary mb-1">Technologies (comma-separated)</label>
            <input value={values.technologies} onChange={(e) => update("technologies", e.target.value)} className={inputClass} placeholder="React.js, Node.js, MongoDB" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">Display Order</label>
            <input type="number" value={values.displayOrder} onChange={(e) => update("displayOrder", e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="flex items-center gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={values.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} className="rounded border-border" />
            Featured on homepage
          </label>
          <label className="flex items-center gap-2 text-sm text-text-secondary">
            <input type="checkbox" checked={values.isActive} onChange={(e) => update("isActive", e.target.checked)} className="rounded border-border" />
            Active / visible on site
          </label>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border p-6 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-bold text-text-primary flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-primary" /> Curriculum
            </h3>
            <p className="text-xs text-text-muted mt-1">
              Shown on the course page, and as the topic list you tick off for each student (Admin &gt; Students).
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <input
              ref={pdfInput}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && readCurriculumPdf(e.target.files[0])}
            />
            <button
              type="button"
              onClick={() => pdfInput.current?.click()}
              disabled={isReadingPdf}
              className="px-3 py-2 rounded-lg border border-primary/30 text-primary text-xs font-semibold hover:bg-primary-50 transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              {isReadingPdf ? (
                <span className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              ) : (
                <FileUp className="w-3.5 h-3.5" />
              )}
              {isReadingPdf ? "Reading PDF..." : "Read from PDF"}
            </button>
            <p className="text-xs font-semibold text-text-secondary whitespace-nowrap">
              {parsedCurriculum.length} topics · {subtopicCount} subtopics
            </p>
          </div>
        </div>
        {pdfNote && (
          <div
            role="status"
            className={`flex items-start justify-between gap-3 px-3 py-2.5 rounded-lg text-xs ${
              pdfNote.ok ? "bg-primary-50 text-text-secondary" : "bg-destructive-light text-destructive"
            }`}
          >
            <span>{pdfNote.text}</span>
            {pdfNote.ok && curriculumBeforePdf !== null && (
              <button type="button" onClick={undoPdf} className="font-semibold text-primary hover:underline flex items-center gap-1 shrink-0">
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
            )}
          </div>
        )}
        <textarea
          rows={14}
          value={values.curriculum}
          onChange={(e) => update("curriculum", e.target.value)}
          className={`${inputClass} font-mono text-[13px] leading-relaxed`}
          placeholder={"Excel for Analysis\n- Formulas and functions\n- Pivot tables\n\nSQL\n- SELECT, WHERE, ORDER BY\n- Joins"}
          spellCheck={false}
        />
        <p className="text-xs text-text-muted">
          Upload the curriculum PDF with &quot;Read from PDF&quot;, or type the topics: one topic per line, its subtopics under it each starting with a dash (-), and a blank line between topics.
          Renaming a subtopic clears that one tick for students who had already marked it done.
        </p>
      </div>

      <p className="text-xs text-text-muted">
        Projects, career opportunities and FAQs aren&apos;t editable from this form yet.
      </p>

      <button type="submit" disabled={isSaving} className="px-6 py-3 rounded-xl gradient-primary text-white font-bold shadow-md hover:shadow-glow transition-all disabled:opacity-50 flex items-center gap-2">
        {isSaving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
        {course ? "Save Changes" : "Create Course"}
      </button>
    </form>
  );
}

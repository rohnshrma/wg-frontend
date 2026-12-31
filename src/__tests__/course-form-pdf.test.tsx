import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const extract = vi.fn();
// Set by a test to fail the read. Kept outside vi.fn: vitest reports a vi.fn
// rejection as a test failure even when the component catches it.
let failWith: string | null = null;
vi.mock("@/lib/curriculumPdf", () => ({
  extractCurriculumFromPdf: (...a: unknown[]) => (failWith ? Promise.reject(new Error(failWith)) : extract(...a)),
}));
vi.mock("@/lib/api", () => ({ default: { post: vi.fn(), put: vi.fn() } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/forms/DocumentUploadField", () => ({ default: () => null }));

import CourseForm from "@/components/admin/CourseForm";

const pdf = () => new File(["%PDF-1.4"], "curriculum.pdf", { type: "application/pdf" });
const curriculumBox = () => screen.getByPlaceholderText(/Excel for Analysis/) as HTMLTextAreaElement;
const fileInput = (c: HTMLElement) => c.querySelector('input[type="file"][accept*="pdf"]') as HTMLInputElement;

describe("CourseForm: Read from PDF", () => {
  beforeEach(() => {
    extract.mockReset();
    failWith = null;
  });

  it("fills the curriculum box from the PDF, and Undo puts the old text back", async () => {
    extract.mockResolvedValue([
      { moduleTitle: "Excel", topics: ["Formulas", "Pivot tables"] },
      { moduleTitle: "SQL", topics: ["Joins"] },
    ]);
    const user = userEvent.setup();
    const { container } = render(<CourseForm />);
    await user.type(curriculumBox(), "Old topic");

    await user.upload(fileInput(container), pdf());

    expect(await screen.findByText(/Read 2 topics and 3 subtopics from curriculum.pdf/)).toBeInTheDocument();
    expect(curriculumBox().value).toContain("Excel\n- Formulas\n- Pivot tables");
    expect(screen.getByText("2 topics · 3 subtopics")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /undo/i }));
    expect(curriculumBox().value).toBe("Old topic");
  });

  it("leaves the box alone and explains when no topics are found", async () => {
    extract.mockResolvedValue([]);
    const user = userEvent.setup();
    const { container } = render(<CourseForm />);
    await user.type(curriculumBox(), "Keep me");

    await user.upload(fileInput(container), pdf());

    expect(await screen.findByText(/Couldn't find topics in that PDF/)).toBeInTheDocument();
    expect(curriculumBox().value).toBe("Keep me");
  });

  it("shows an error when the PDF can't be read", async () => {
    failWith = "damaged file";
    const user = userEvent.setup();
    const { container } = render(<CourseForm />);

    await user.upload(fileInput(container), pdf());

    expect(await screen.findByText(/Couldn't read that PDF/)).toBeInTheDocument();
  });
});

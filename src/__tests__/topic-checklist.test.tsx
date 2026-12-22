import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const get = vi.fn();
const patch = vi.fn();
vi.mock("@/lib/api", () => ({ default: { get: (...a: unknown[]) => get(...a), patch: (...a: unknown[]) => patch(...a) } }));

import TopicChecklist from "@/components/dashboard/TopicChecklist";

const checklist = (excelDone: boolean[]) => {
  const excel = ["Formulas", "Pivot tables"].map((title, i) => ({ key: `excel::${title.toLowerCase()}`, title, done: excelDone[i] }));
  const sql = [{ key: "sql::joins", title: "Joins", done: false }];
  const excelCompleted = excel.filter((t) => t.done).length;
  return {
    courseTitle: "Data Analytics",
    modules: [
      { title: "Excel", topics: excel, completed: excelCompleted, total: 2 },
      { title: "SQL", topics: sql, completed: 0, total: 1 },
    ],
    completed: excelCompleted,
    total: 3,
  };
};

describe("Topic checklist", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lets the admin tick a student's subtopic and saves it", async () => {
    get.mockResolvedValue({ data: { data: checklist([true, false]) } });
    patch.mockResolvedValue({ data: { data: checklist([true, true]) } });
    render(<TopicChecklist studentId="s1" />);

    expect(await screen.findByText("33%")).toBeInTheDocument();
    expect(screen.getByText("1 of 3 done")).toBeInTheDocument();

    // Excel still has one left, so it opens by itself.
    const pivot = screen.getByRole("checkbox", { name: "Pivot tables" });
    expect(pivot).not.toBeChecked();
    await userEvent.click(pivot);

    expect(get).toHaveBeenCalledWith("/students/s1/checklist");
    expect(patch).toHaveBeenCalledWith("/students/s1/checklist", { key: "excel::pivot tables", done: true });
    await waitFor(() => expect(screen.getByText("2 of 3 done")).toBeInTheDocument());
    expect(screen.getByRole("checkbox", { name: "Pivot tables" })).toBeChecked();
  });

  it("puts the tick back and says so when saving fails", async () => {
    get.mockResolvedValue({ data: { data: checklist([false, false]) } });
    patch.mockRejectedValue({ response: { data: { message: "Network down" } } });
    render(<TopicChecklist studentId="s1" />);

    await userEvent.click(await screen.findByRole("checkbox", { name: "Formulas" }));
    expect(await screen.findByText("Network down")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Formulas" })).not.toBeChecked();
    expect(screen.getByText("0 of 3 done")).toBeInTheDocument();
  });

  it("shows the student their progress read-only, with nothing to tick", async () => {
    get.mockResolvedValue({ data: { data: checklist([true, false]) } });
    render(<TopicChecklist />);

    expect(await screen.findByText("Your progress")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/students/me/checklist");
    expect(screen.getByText("1 of 3 done")).toBeInTheDocument();
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(screen.getByText(/\(completed\)/)).toBeInTheDocument();
    expect(patch).not.toHaveBeenCalled();
  });

  it("says so when the course has no topics yet", async () => {
    get.mockResolvedValue({ data: { data: { courseTitle: "X", modules: [], completed: 0, total: 0 } } });
    render(<TopicChecklist />);
    expect(await screen.findByText(/hasn.t been added yet/)).toBeInTheDocument();
  });
});

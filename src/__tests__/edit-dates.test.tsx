import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const get = vi.fn();
const patch = vi.fn();
vi.mock("@/lib/api", () => ({
  default: { get: (...a: unknown[]) => get(...a), patch: (...a: unknown[]) => patch(...a), post: vi.fn() },
}));

import EditableDate, { toDateInputValue } from "@/components/admin/EditableDate";
import InstallmentPlanModal from "@/components/admin/InstallmentPlanModal";

const installments = [
  { _id: "i1", installmentNumber: 1, amount: 10000, dueDate: "2027-01-10T00:00:00.000Z", status: "paid" },
  { _id: "i2", installmentNumber: 2, amount: 10000, dueDate: "2027-02-10T00:00:00.000Z", status: "pending" },
];

describe("toDateInputValue", () => {
  it("gives YYYY-MM-DD, or empty for nothing", () => {
    expect(toDateInputValue("2027-02-10T00:00:00.000Z")).toMatch(/^2027-02-1[01]$/);
    expect(toDateInputValue(null)).toBe("");
    expect(toDateInputValue("not a date")).toBe("");
  });
});

describe("EditableDate", () => {
  it("saves the picked date", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<EditableDate value="2026-01-01T00:00:00.000Z" name="joining date" onSave={onSave} />);

    await user.click(screen.getByRole("button", { name: "Change joining date" }));
    const input = screen.getByLabelText("joining date") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "2026-02-15");
    await user.click(screen.getByRole("button", { name: "Save joining date" }));

    expect(onSave).toHaveBeenCalledWith("2026-02-15");
    await waitFor(() => expect(screen.queryByLabelText("joining date")).not.toBeInTheDocument());
  });

  it("stays open when saving fails", async () => {
    const onSave = vi.fn(() => Promise.reject("nope"));
    const user = userEvent.setup();
    render(<EditableDate value="2026-01-01T00:00:00.000Z" name="joining date" onSave={onSave} />);

    await user.click(screen.getByRole("button", { name: "Change joining date" }));
    const input = screen.getByLabelText("joining date") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "2026-03-01");
    await user.click(screen.getByRole("button", { name: "Save joining date" }));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(screen.getByLabelText("joining date")).toBeInTheDocument();
  });
});

describe("InstallmentPlanModal due dates", () => {
  beforeEach(() => {
    get.mockReset();
    patch.mockReset();
    get.mockImplementation((url: string) =>
      Promise.resolve({ data: { data: url.includes("mandate") ? null : installments } })
    );
  });

  it("lets an unpaid installment's due date change, but not a paid one", async () => {
    patch.mockResolvedValue({ data: {} });
    const user = userEvent.setup();
    render(<InstallmentPlanModal studentId="s1" studentName="Asha" pendingAmount={10000} onClose={() => {}} />);

    await screen.findByRole("button", { name: "Change due date for installment 2" });
    expect(screen.queryByRole("button", { name: "Change due date for installment 1" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Change due date for installment 2" }));
    const input = screen.getByLabelText("due date for installment 2") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "2027-03-05");
    await user.click(screen.getByRole("button", { name: "Save due date for installment 2" }));

    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith("/payments/installments/i2/due-date", { dueDate: "2027-03-05" })
    );
  });

  it("shows the server's message when the change is refused", async () => {
    patch.mockImplementation(() => Promise.reject({ response: { data: { message: "This installment is already paid" } } }));
    const user = userEvent.setup();
    render(<InstallmentPlanModal studentId="s1" studentName="Asha" pendingAmount={10000} onClose={() => {}} />);

    await user.click(await screen.findByRole("button", { name: "Change due date for installment 2" }));
    const input = screen.getByLabelText("due date for installment 2") as HTMLInputElement;
    await user.clear(input);
    await user.type(input, "2027-03-05");
    await user.click(screen.getByRole("button", { name: "Save due date for installment 2" }));

    expect(await screen.findByText("This installment is already paid")).toBeInTheDocument();
  });
});

import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import EnquiryFormModal from "@/components/crm/EnquiryFormModal";
import type { Enquiry } from "@/types/crm";
import { SOURCE_LABELS } from "@/types/crm";

vi.mock("@/lib/api", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const staff = { _id: "u1", email: "admin@webigeeks.com", name: "Admin", role: "admin" as const };

const whatsappEnquiry: Enquiry = {
  _id: "e1",
  name: "Priya",
  course: "Not decided",
  mobile: "9812345678",
  enquiryDate: "2026-12-02T09:00:00.000Z",
  source: "whatsapp",
  stage: "new_enquiry",
  stageHistory: [],
  owner: staff,
  createdBy: staff,
  createdAt: "2026-12-02T09:00:00.000Z",
  updatedAt: "2026-12-02T09:00:00.000Z",
} as Enquiry;

describe("WhatsApp enquiry source", () => {
  it("has a label, so auto-created cards don't show a blank source", () => {
    expect(SOURCE_LABELS.whatsapp).toBe("WhatsApp");
  });

  it("editing a WhatsApp enquiry keeps its source selected instead of silently changing it", async () => {
    render(<EnquiryFormModal open onClose={() => {}} onSaved={() => {}} enquiry={whatsappEnquiry} />);
    const select = (await screen.findByLabelText(/source/i)) as HTMLSelectElement;
    expect(select.value).toBe("whatsapp");
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).toContain("WhatsApp");
  });

  it("a new manual enquiry is not offered the WhatsApp source", async () => {
    render(<EnquiryFormModal open onClose={() => {}} onSaved={() => {}} />);
    const select = (await screen.findByLabelText(/source/i)) as HTMLSelectElement;
    expect(within(select).getAllByRole("option").map((o) => o.textContent)).not.toContain("WhatsApp");
  });
});

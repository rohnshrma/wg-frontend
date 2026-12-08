import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";

const get = vi.fn();
const put = vi.fn();
const post = vi.fn();
const del = vi.fn();
vi.mock("@/lib/api", () => ({ default: { get: (...a: unknown[]) => get(...a), put: (...a: unknown[]) => put(...a), post: (...a: unknown[]) => post(...a), delete: (...a: unknown[]) => del(...a) } }));

import AdminAiDeskPage from "@/app/admin/ai/page";

const respond = (aiEnabled: boolean) =>
  get.mockImplementation(async (url: string) => {
    if (url === "/ai/settings") return { data: { data: { aiEnabled, aiMonthlyCapInr: 1000, spentThisMonthInr: 120 } } };
    if (url === "/ai/faq") return { data: { data: [{ _id: "f1", topic: "address", question: "Where are you?", answer: "Sector 14", isActive: true }] } };
    return { data: { data: [] } };
  });

describe("Admin AI desk", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    put.mockResolvedValue({});
    post.mockResolvedValue({});
  });

  it("shows the switch, spend and FAQ, and turns the AI on", async () => {
    respond(false);
    render(<AdminAiDeskPage />);
    expect(await screen.findByText("AI is OFF")).toBeInTheDocument();
    expect(screen.getByText("Spent this month: ₹120")).toBeInTheDocument();
    expect(screen.getByText("Where are you?")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("switch", { name: /AI assistant/ }));
    await waitFor(() => expect(put).toHaveBeenCalledWith("/ai/settings", { aiEnabled: true }));
  });

  it("adds a demo slot in India time", async () => {
    respond(true);
    render(<AdminAiDeskPage />);
    await screen.findByText("AI is ON");
    await userEvent.type(screen.getByLabelText("Date"), "2026-12-12");
    await userEvent.click(screen.getByRole("button", { name: /Add slot/ }));
    await waitFor(() =>
      expect(post).toHaveBeenCalledWith("/ai/demo-slots", { startsAt: "2026-12-12T11:00:00+05:30", seats: 5 })
    );
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

const get = vi.fn();
vi.mock("@/lib/api", () => ({ default: { get: (...a: unknown[]) => get(...a) } }));

import ResponseWhatsAppSection, { formatWait } from "@/components/admin/ResponseWhatsAppSection";

describe("Response & WhatsApp analytics", () => {
  it("formats wait times", () => {
    expect(formatWait(null)).toBe("—");
    expect(formatWait(42)).toBe("42s");
    expect(formatWait(600)).toBe("10 min");
    expect(formatWait(5400)).toBe("1.5 h");
  });

  it("shows each source with reply time, rates and outcomes, plus AI spend", async () => {
    get.mockResolvedValue({
      data: {
        data: {
          days: 30,
          sources: [{ source: "justdial", enquiries: 4, gotReply: 3, medianFirstReplySeconds: 45, repliedBack: 2, demosBooked: 2, demosAttended: 1, admitted: 1 }],
          metaMessages: [{ category: "utility", count: 7 }],
          ai: { spentThisMonthInr: 120, capInr: 1000, enabled: true },
        },
      },
    });
    render(<ResponseWhatsAppSection />);
    const row = (await screen.findByText("Justdial")).closest("tr")!;
    expect(within(row).getByText("45s")).toBeInTheDocument();
    expect(within(row).getByText("75%")).toBeInTheDocument();
    expect(within(row).getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("₹120 spent")).toBeInTheDocument();
    expect(screen.getByText("utility")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/analytics/response?days=30");
  });
});

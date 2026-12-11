import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const wa = vi.hoisted(() => ({
  fetchUnlinkedChats: vi.fn(),
  fetchUnlinkedThread: vi.fn(),
  replyToUnlinked: vi.fn(),
}));
vi.mock("@/lib/whatsapp", async (orig) => ({ ...(await orig<typeof import("@/lib/whatsapp")>()), ...wa }));

import { UnlinkedChatList, UnlinkedThreadPane, displayNumber } from "@/components/crm/UnlinkedChats";

const WA = "447700900123";
const now = new Date().toISOString();

beforeEach(() => Object.values(wa).forEach((fn) => fn.mockReset()));

describe("chats not in the CRM", () => {
  it("lists them with the full number, and opens one on tap", async () => {
    wa.fetchUnlinkedChats.mockResolvedValue([
      { waId: WA, profileName: null, count: 3, lastAt: now, lastPreview: "[They sent something WhatsApp can't show here.]", windowOpen: true, optedOut: false },
    ]);
    const onSelect = vi.fn();
    render(<UnlinkedChatList selectedWa={null} onSelect={onSelect} />);

    expect(await screen.findByText("Not in the CRM (1)")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /\+447700900123/ }));
    expect(onSelect).toHaveBeenCalledWith(WA);
    expect(screen.getByText(/can reply now/)).toBeTruthy();
  });

  it("shows nothing for counsellors (403) or when there are none", async () => {
    wa.fetchUnlinkedChats.mockRejectedValue({ response: { status: 403 } });
    const { container } = render(<UnlinkedChatList selectedWa={null} onSelect={() => {}} />);
    await waitFor(() => expect(wa.fetchUnlinkedChats).toHaveBeenCalled());
    expect(container.textContent).toBe("");
  });

  it("thread shows WhatsApp's reason and lets an admin reply inside the 24 hours", async () => {
    wa.fetchUnlinkedThread.mockResolvedValue({
      waId: WA,
      profileName: "Sam",
      window: { open: true, closesAt: now, lastInboundAt: now, optedOut: false },
      messages: [
        { _id: "1", direction: "inbound", preview: "[They sent something WhatsApp can't show here.]", status: "received", error: "Meta 131051: Message type unknown", createdAt: now },
      ],
    });
    wa.replyToUnlinked.mockResolvedValue(undefined);
    render(<UnlinkedThreadPane waId={WA} onBack={() => {}} />);

    expect(await screen.findByText(/WhatsApp says: Meta 131051/)).toBeTruthy();
    expect(screen.getByRole("link", { name: /Call/ }).getAttribute("href")).toBe(`tel:+${WA}`);
    fireEvent.change(screen.getByLabelText("Reply"), { target: { value: "Hi, please send that again as text" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(wa.replyToUnlinked).toHaveBeenCalledWith(WA, "Hi, please send that again as text"));
  });

  it("when the 24 hours have passed, explains instead of offering a reply box", async () => {
    wa.fetchUnlinkedThread.mockResolvedValue({
      waId: WA, profileName: null,
      window: { open: false, closesAt: null, lastInboundAt: null, optedOut: false },
      messages: [{ _id: "1", direction: "inbound", preview: "hi", status: "received", createdAt: now }],
    });
    render(<UnlinkedThreadPane waId={WA} onBack={() => {}} />);
    expect(await screen.findByText(/within 24 hours of their last message/)).toBeTruthy();
    expect(screen.queryByLabelText("Reply")).toBeNull();
  });

  it("formats Indian and foreign numbers", () => {
    expect(displayNumber("919812345678")).toBe("+91 98123 45678");
    expect(displayNumber(WA)).toBe("+447700900123");
  });
});

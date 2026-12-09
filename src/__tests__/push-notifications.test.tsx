import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const push = vi.hoisted(() => ({
  getPushState: vi.fn(),
  enablePush: vi.fn(),
  disablePush: vi.fn(),
  sendTestPush: vi.fn(),
  resyncPush: vi.fn(),
}));
vi.mock("@/lib/push", async (orig) => ({ ...(await orig<typeof import("@/lib/push")>()), ...push }));

import PushNotificationsToggle from "@/components/crm/PushNotificationsToggle";
import { urlBase64ToUint8Array } from "@/lib/push";

beforeEach(() => {
  Object.values(push).forEach((fn) => fn.mockReset());
  push.resyncPush.mockResolvedValue(undefined);
  document.head.querySelectorAll('link[rel="manifest"]').forEach((l) => l.remove());
});

describe("phone notifications toggle", () => {
  it("offers to turn notifications on, and confirms once they are", async () => {
    push.getPushState.mockResolvedValue("off");
    push.enablePush.mockResolvedValue("on");
    render(<PushNotificationsToggle />);

    fireEvent.click(await screen.findByRole("button", { name: /Get notified of new messages/ }));
    expect(await screen.findByText("Notifications on")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toMatch(/alert for every new WhatsApp message/);
    expect(push.enablePush).toHaveBeenCalledOnce();
  });

  it("when on: send a test, and turn off", async () => {
    push.getPushState.mockResolvedValue("on");
    push.sendTestPush.mockResolvedValue(1);
    push.disablePush.mockResolvedValue("off");
    render(<PushNotificationsToggle />);

    fireEvent.click(await screen.findByRole("button", { name: "Send a test" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toMatch(/Test sent/));

    fireEvent.click(screen.getByRole("button", { name: "Turn off" }));
    expect(await screen.findByRole("button", { name: /Get notified/ })).toBeTruthy();
  });

  it("tells iPhone users to add the desk to the Home screen, and adds the app manifest", async () => {
    push.getPushState.mockResolvedValue("needs-install");
    render(<PushNotificationsToggle />);
    expect(await screen.findByText(/Add to Home/)).toBeTruthy();
    expect(document.querySelector('link[rel="manifest"]')?.getAttribute("href")).toBe("/crm.webmanifest");
  });

  it("explains how to unblock, and shows nothing where push isn't possible", async () => {
    push.getPushState.mockResolvedValue("blocked");
    const { unmount } = render(<PushNotificationsToggle />);
    expect(await screen.findByText(/blocked for this site/)).toBeTruthy();
    unmount();

    push.getPushState.mockResolvedValue("unsupported");
    const { container } = render(<PushNotificationsToggle />);
    await waitFor(() => expect(push.getPushState).toHaveBeenCalledTimes(2));
    expect(container.textContent).toBe("");
  });

  it("decodes the server's base64url public key to raw bytes", () => {
    expect(Array.from(urlBase64ToUint8Array("AQID-_8"))).toEqual([1, 2, 3, 251, 255]);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { createEvent, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import api from "@/lib/api";
import WhatsAppChatView, { templatesForSource } from "@/components/crm/WhatsAppChatView";
import type { WhatsAppThread } from "@/types/whatsapp";

vi.mock("@/lib/api", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

let currentId: string | null = null;
const push = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/crm/whatsapp",
  useRouter: () => ({ push, replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(currentId ? `id=${currentId}` : ""),
}));

const mocked = api as unknown as {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  patch: ReturnType<typeof vi.fn>;
};

const now = Date.now();
const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString();

const inbox = {
  chats: [
    {
      _id: "e1",
      name: "Rahul Sharma",
      mobile: "9812345678",
      course: "Data Analytics",
      stage: "new_enquiry",
      source: "justdial",
      owner: { _id: "u1", email: "a@x.com", name: "Admin" },
      whatsapp: { unread: 3, lastMessageAt: iso(1), lastMessagePreview: "fees?", lastMessageDirection: "inbound" },
    },
  ],
  unreadTotal: 3,
  unreadChats: 1,
};

const thread = (overrides: Partial<WhatsAppThread> = {}): WhatsAppThread => ({
  enquiry: { _id: "e1", name: "Rahul Sharma", mobile: "9812345678", course: "Data Analytics", stage: "new_enquiry", source: "justdial" },
  messages: [
    { _id: "m3", direction: "inbound", preview: "fees?", status: "received", createdAt: iso(1) },
    {
      _id: "m2",
      direction: "outbound",
      preview: "[template enquiry_received_course] Rahul | Data Analytics | 2 Dec 2026",
      templateName: "enquiry_received_course",
      status: "sent",
      deliveryStatus: "read",
      createdAt: iso(30),
    },
    { _id: "m1", direction: "outbound", preview: "Hi", status: "failed", error: "api_error", createdAt: iso(60) },
  ],
  hasMore: false,
  window: { open: true, closesAt: new Date(now + 5 * 3_600_000).toISOString(), lastInboundAt: iso(1), optedOut: false },
  unread: 0,
  humanTakeover: { active: false },
  templates: [
    {
      name: "enquiry_followup",
      body: "Hi {{1}}, this is a follow-up on your enquiry made on {{2}} via Justdial.",
      params: [
        { key: "name", suggested: "Rahul Sharma" },
        { key: "enquiry_date", suggested: "2 Dec 2026" },
      ],
    },
    {
      name: "enquiry_received_course",
      body: "Hi {{1}}, your enquiry about {{2}} made on {{3}} via Justdial has been received.",
      params: [
        { key: "name", suggested: "Rahul Sharma" },
        { key: "course", suggested: "Data Analytics" },
        { key: "enquiry_date", suggested: "2 Dec 2026" },
      ],
    },
  ],
  ...overrides,
});

const routeGet = (t: WhatsAppThread) =>
  mocked.get.mockImplementation(async (url: string) => {
    if (url.startsWith("/enquiries/whatsapp-inbox")) return { data: { data: inbox } };
    if (url.startsWith("/enquiries/e1/whatsapp")) return { data: { data: t } };
    throw new Error(`unexpected GET ${url}`);
  });

beforeEach(() => {
  vi.clearAllMocks();
  currentId = null;
  mocked.post.mockResolvedValue({ data: { data: {} } });
});

describe("WhatsApp chat view", () => {
  it("lists chats with an unread badge and opens one via ?id=", async () => {
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const row = await screen.findByRole("button", { name: /Rahul Sharma/ });
    expect(within(row).getByLabelText("3 unread")).toBeInTheDocument();
    await user.click(row);
    expect(push).toHaveBeenCalledWith("/admin/crm/whatsapp?id=e1");
  });

  it("shows the thread newest first, with template, read and failed states", async () => {
    currentId = "e1";
    routeGet(thread());
    render(<WhatsAppChatView />);
    await screen.findByText("Take over from AI");
    // "fees?" also appears in the chat list, which comes first in the DOM.
    const newest = screen.getAllByText("fees?").at(-1)!;
    // A template message shows what the enquirer saw: the body with its values filled in.
    const middle = screen.getByText("Hi Rahul, your enquiry about Data Analytics made on 2 Dec 2026 via Justdial has been received.");
    const oldest = screen.getByText("Hi");
    const follows = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(newest, middle)).toBe(true);
    expect(follows(middle, oldest)).toBe(true);
    expect(screen.getByText(/Template: enquiry_received_course/)).toBeInTheDocument();
    expect(screen.getByLabelText("Read")).toBeInTheDocument();
    expect(screen.getByText(/Not delivered: api_error/)).toBeInTheDocument();
  });

  it("inside the window: a free-text reply is sent", async () => {
    currentId = "e1";
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    await user.type(await screen.findByLabelText("Reply"), "Batch starts Monday");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/enquiries/e1/whatsapp/reply", { text: "Batch starts Monday" })
    );
  });

  it("window closed: only the template form is offered, prefilled, and it sends the template", async () => {
    currentId = "e1";
    routeGet(thread({ window: { open: false, closesAt: iso(60), lastInboundAt: iso(25 * 60), optedOut: false } }));
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    expect(await screen.findByText(/window is closed/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Reply")).not.toBeInTheDocument();
    expect(screen.getByText("Hi Rahul Sharma, this is a follow-up on your enquiry made on 2 Dec 2026 via Justdial.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Send template/ }));
    await waitFor(() =>
      expect(mocked.post).toHaveBeenCalledWith("/enquiries/e1/whatsapp/template", {
        templateName: "enquiry_followup",
        params: ["Rahul Sharma", "2 Dec 2026"],
      })
    );
  });

  it("an opted-out enquirer gets no composer at all", async () => {
    currentId = "e1";
    routeGet(thread({ window: { open: true, closesAt: null, lastInboundAt: iso(1), optedOut: true } }));
    render(<WhatsAppChatView />);
    expect(await screen.findByText(/opted out/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Reply")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Send template/ })).not.toBeInTheDocument();
  });

  it("the takeover switch calls the API and reflects the new state", async () => {
    currentId = "e1";
    routeGet(thread());
    mocked.patch.mockResolvedValue({ data: { data: { humanTakeover: { active: true, by: { _id: "u1", email: "a@x.com", name: "Admin" } } } } });
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const toggle = await screen.findByRole("switch", { name: "Take over from AI" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(mocked.patch).toHaveBeenCalledWith("/enquiries/e1/whatsapp/takeover", { active: true });
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
    expect(screen.getByText(/Admin is handling this chat/)).toBeInTheDocument();
  });

  it("opening a chat with unread messages marks it read", async () => {
    currentId = "e1";
    routeGet(thread({ unread: 2 }));
    render(<WhatsAppChatView />);
    await waitFor(() => expect(mocked.post).toHaveBeenCalledWith("/enquiries/e1/whatsapp/read"));
  });

  it("attaches a file with a caption, and can remove it first", async () => {
    currentId = "e1";
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const input = await screen.findByLabelText("Attach a file");
    const pdf = new File(["%PDF-1.4"], "curriculum.pdf", { type: "application/pdf" });
    await user.upload(input, pdf);
    await user.click(await screen.findByRole("button", { name: "Remove file" }));
    expect(screen.queryByText("curriculum.pdf")).not.toBeInTheDocument();

    await user.upload(input, pdf);
    await screen.findByText("curriculum.pdf");
    await user.type(screen.getByLabelText("Reply"), "Full syllabus");
    await user.click(screen.getByRole("button", { name: "Send" }));
    await waitFor(() => expect(mocked.post).toHaveBeenCalledWith("/enquiries/e1/whatsapp/attachment", expect.any(FormData), expect.anything()));
    const form = mocked.post.mock.calls.find(([url]) => url.endsWith("/attachment"))![1] as FormData;
    expect((form.get("file") as File).name).toBe("curriculum.pdf");
    expect(form.get("caption")).toBe("Full syllabus");
    await waitFor(() => expect(screen.queryByText("curriculum.pdf")).not.toBeInTheDocument());
  });

  it("refuses a video over WhatsApp's 16 MB limit before uploading", async () => {
    currentId = "e1";
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const big = new File([new Uint8Array(16 * 1024 * 1024 + 1)], "big.mp4", { type: "video/mp4" });
    await user.upload(await screen.findByLabelText("Attach a file"), big);
    expect(await screen.findByText(/limit is 16 MB/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("shows photos, files and clickable links, and never links other schemes", async () => {
    currentId = "e1";
    routeGet(
      thread({
        messages: [
          { _id: "p1", direction: "inbound", preview: "[image] marksheet", status: "received", createdAt: iso(1), media: { mimeType: "image/jpeg", caption: "marksheet" } },
          { _id: "p2", direction: "outbound", preview: "[document] a.pdf", status: "sent", createdAt: iso(2), media: { mimeType: "application/pdf", filename: "a.pdf" } },
          { _id: "p3", direction: "inbound", preview: "see https://example.com/x. or javascript:alert(1)", status: "received", createdAt: iso(3) },
        ],
      })
    );
    render(<WhatsAppChatView />);
    expect((await screen.findByAltText("marksheet")).getAttribute("src")).toMatch(/\/enquiries\/e1\/whatsapp\/media\/p1$/);
    expect(screen.getByRole("link", { name: "a.pdf" }).getAttribute("href")).toMatch(/\/media\/p2$/);
    expect(screen.getByRole("link", { name: "https://example.com/x" })).toHaveAttribute("href", "https://example.com/x");
    expect(screen.queryByRole("link", { name: /javascript/ })).not.toBeInTheDocument();
  });

  it("the paperclip opens a menu; each option opens the right picker", async () => {
    currentId = "e1";
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const input = (await screen.findByLabelText("Attach a file")) as HTMLInputElement;
    const click = vi.spyOn(input, "click").mockImplementation(() => {});
    const pick = async (name: string) => {
      await user.click(screen.getByRole("button", { name: "Attach" }));
      await user.click(screen.getByRole("button", { name }));
      return [input.accept, input.hasAttribute("capture")];
    };
    expect(await pick("Camera")).toEqual(["image/*", true]);
    expect(await pick("Photo")).toEqual(["image/*", false]);
    expect((await pick("PDF / Document"))[0]).toMatch(/^\.pdf,/);
    expect(await pick("Video")).toEqual(["video/mp4", false]);
    expect(click).toHaveBeenCalledTimes(4);
    expect(screen.queryByRole("button", { name: "Photo" })).not.toBeInTheDocument(); // closes after a choice
  });

  it("the Link option checks the address and adds it to the message", async () => {
    currentId = "e1";
    routeGet(thread());
    const user = userEvent.setup();
    render(<WhatsAppChatView />);
    const reply = await screen.findByLabelText("Reply");
    await user.type(reply, "See this");
    await user.click(screen.getByRole("button", { name: "Attach" }));
    await user.click(screen.getByRole("button", { name: "Link" }));
    await user.type(screen.getByLabelText("Link address"), "javascript:alert(1)");
    await user.click(screen.getByRole("button", { name: "Add link" }));
    expect(screen.getByText(/doesn't look like a link/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Link address"));
    await user.type(screen.getByLabelText("Link address"), "webigeeks.com/courses{Enter}");
    expect(reply).toHaveValue("See this\nhttps://webigeeks.com/courses");
    expect(mocked.post).not.toHaveBeenCalled();
  });

  const dropFiles = (files: File[]) => {
    const dataTransfer = { types: ["Files"], files };
    fireEvent.dragOver(window, { dataTransfer });
    const overlay = !!screen.queryByText(/Drop the file/);
    const drop = createEvent.drop(window, { dataTransfer });
    fireEvent(window, drop);
    return { overlay, prevented: drop.defaultPrevented };
  };
  const pdf = new File(["%PDF-1.4"], "dropped.pdf", { type: "application/pdf" });

  it("a dropped file is attached; two at once are refused", async () => {
    currentId = "e1";
    routeGet(thread());
    render(<WhatsAppChatView />);
    await screen.findByLabelText("Reply");
    // The window listeners attach just after the first paint.
    await waitFor(() => expect(dropFiles([pdf, pdf]).overlay).toBe(true));
    expect(screen.getByText(/One file at a time/)).toBeInTheDocument();
    dropFiles([pdf]);
    expect(await screen.findByText("dropped.pdf")).toBeInTheDocument();
    expect(screen.queryByText(/Drop the file/)).not.toBeInTheDocument();
    expect(mocked.post).not.toHaveBeenCalled(); // attached, not sent
  });

  it("with the window closed, a drop does nothing, but the browser still doesn't open the file", async () => {
    currentId = "e1";
    routeGet(thread({ window: { open: false, closesAt: iso(60), lastInboundAt: iso(25 * 60), optedOut: false } }));
    render(<WhatsAppChatView />);
    await screen.findByText(/window is closed/);
    await waitFor(() => expect(dropFiles([pdf])).toEqual({ overlay: false, prevented: true }));
    expect(screen.queryByText("dropped.pdf")).not.toBeInTheDocument();
  });
});

describe("website enquiries in the chat view", () => {
  const website = (body: string, name: string) => ({ name, body, params: [] });
  const all = [
    website("Hi {{1}}, your enquiry made on {{2}} via Justdial has been received.", "enquiry_received"),
    website("Hi {{1}}, this is a follow-up on your enquiry made on {{2}} via Justdial.", "enquiry_followup"),
    website("Hi {{1}}, your enquiry made on {{2}} via our website has been received.", "website_enquiry_generic"),
  ];

  it("a website lead is never offered a template that says 'via Justdial'", () => {
    expect(templatesForSource(all, "website").map((t) => t.name)).toEqual(["website_enquiry_generic"]);
  });

  it("a Justdial lead is not offered the website template", () => {
    expect(templatesForSource(all, "justdial").map((t) => t.name)).toEqual(["enquiry_received", "enquiry_followup"]);
  });

  it("if nothing fits, every template is still offered", () => {
    expect(templatesForSource(all.slice(0, 2), "website")).toHaveLength(2);
  });

  it("no WhatsApp message from them yet: says we are waiting for their reply, not that the window closed", async () => {
    currentId = "e1";
    routeGet(thread({ window: { open: false, closesAt: null, lastInboundAt: null, optedOut: false } }));
    render(<WhatsAppChatView />);
    expect(await screen.findByText(/Waiting for Rahul to message you on WhatsApp/)).toBeInTheDocument();
    expect(screen.queryByText(/window is closed/)).not.toBeInTheDocument();
  });
});

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ContinueOnWhatsApp from "@/components/shared/ContinueOnWhatsApp";
import { siteConfig, whatsappLink } from "@/config/site";

describe("Continue on WhatsApp", () => {
  it("site WhatsApp goes to the desk (Cloud API) number, not the personal one", () => {
    expect(siteConfig.contact.whatsapp).toBe("+917827607815");
    expect(whatsappLink()).toBe("https://wa.me/917827607815");
  });

  it("opens the desk number with their name, action and course pre-typed", () => {
    render(<ContinueOnWhatsApp name="Arbaz Alam" course="the Data Analytics course" action="downloaded the curriculum" />);
    const href = screen.getByRole("link", { name: /Continue on WhatsApp/ }).getAttribute("href")!;
    expect(href.startsWith("https://wa.me/917827607815?text=")).toBe(true);
    expect(decodeURIComponent(href.split("text=")[1])).toBe(
      "Hi WebiGeeks, I'm Arbaz. I just downloaded the curriculum for the Data Analytics course on your website. Please share the details."
    );
  });

  it("works without a name (forms that clear their fields after submitting)", () => {
    render(<ContinueOnWhatsApp action="sent an enquiry" course="Not decided" />);
    const href = screen.getByRole("link", { name: /Continue on WhatsApp/ }).getAttribute("href")!;
    expect(decodeURIComponent(href.split("text=")[1])).toBe("Hi WebiGeeks. I just sent an enquiry on your website. Please share the details.");
  });
});

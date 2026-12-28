declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Sends GA4's recommended "generate_lead" event once an enquiry has been
// accepted by /leads, so Analytics can show which form, page and traffic
// source bring in enquiries. The Google Ads conversions on the course and ad
// pages are separate and unchanged. To count it as a key event, mark
// "generate_lead" as a key event in GA4 (Admin > Events).
export function trackLead(source: string, course?: string) {
  if (typeof window === "undefined" || !window.gtag) return;
  window.gtag("event", "generate_lead", {
    lead_source: source,
    course: course || "not_set",
  });
}

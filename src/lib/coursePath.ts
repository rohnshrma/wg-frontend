// The public URL of a course. Every course lives at /courses/<slug>, except Data
// Analytics: its page is /data-analytics-course-gurugram (moved over from the
// webigeeks.in landing page), and both of its old /courses URLs 301 there
// (next.config.ts). Linking straight to the new URL saves visitors and Google
// a redirect hop. Safe to import from client and server components.
export const DATA_ANALYTICS_PATH = "/data-analytics-course-gurugram";

// The original slug and its later rename; the database course uses the second.
const DATA_ANALYTICS_SLUGS = new Set(["data-analytics", "data-analytics-with-python"]);

export const isDataAnalyticsSlug = (slug: string): boolean => DATA_ANALYTICS_SLUGS.has(slug);

export function coursePath(slug: string): string {
  return isDataAnalyticsSlug(slug) ? DATA_ANALYTICS_PATH : `/courses/${slug}`;
}

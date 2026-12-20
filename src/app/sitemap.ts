import type { MetadataRoute } from "next";
import { getCourses } from "@/lib/courses";
import { getBlogs } from "@/lib/blog";
import { siteConfig } from "@/config/site";
import { locationPages } from "@/data/locationPages";
import { isDataAnalyticsSlug } from "@/lib/coursePath";

const staticRoutes = [
  "",
  "/about",
  "/courses",
  "/testimonials",
  "/gallery",
  "/blog",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [courses, blogs] = await Promise.all([getCourses(), getBlogs()]);

  // Genuinely static routes — "now" is an honest lastModified for these.
  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  // Local-intent landing pages — one real page per course × Gurugram, sourced
  // from the same data file CourseDetailContent reads for its reciprocal
  // links, so the two can't drift out of sync with each other.
  const locationEntries: MetadataRoute.Sitemap = locationPages.map((page) => ({
    url: `${siteConfig.url}${page.path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  // DB-backed routes — use the real updatedAt so crawlers can trust this
  // field instead of every URL claiming to have changed on every build.
  // Data Analytics is left out: its /courses URL 301s to
  // /data-analytics-course-gurugram, which locationEntries above already lists.
  const courseEntries: MetadataRoute.Sitemap = courses.filter((course) => !isDataAnalyticsSlug(course.slug)).map((course) => ({
    url: `${siteConfig.url}/courses/${course.slug}`,
    lastModified: course.updatedAt ? new Date(course.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  // Previously missing entirely — blog posts had their own generateMetadata
  // but were never enumerated here, leaving them undiscoverable via sitemap.
  const blogEntries: MetadataRoute.Sitemap = blogs.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.createdAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticEntries, ...locationEntries, ...courseEntries, ...blogEntries];
}

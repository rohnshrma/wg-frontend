import type { Metadata } from "next";
import { getTestimonials } from "@/lib/testimonials";
import { organizationSchema } from "@/lib/schema";
import DataAnalyticsContent from "./DataAnalyticsContent";
import { faqs } from "./faqs";

// The Data Analytics page now lives on webigeeks.com. Its design, sections and
// copy come from the webigeeks.in ad landing page (src/app/(ads)/lp/data-analytics-course),
// copied here rather than shared so the .in page stays exactly as it is.
// /courses/data-analytics and /courses/data-analytics-with-python 301 here (next.config.ts).
const CANONICAL_URL = "https://webigeeks.com/data-analytics-course-gurugram";

const TITLE = "Data Analytics Course in Gurgaon (Sector 14) | Fees & Free Demo | WebiGeeks";
const DESCRIPTION =
  "6–7 month Data Analytics course in Sector 14, Gurugram: Excel, SQL, Python, Power BI & Tableau. Offline or live online. ₹21,000 one-time or ₹23,000 in installments. Book a free demo.";

export const metadata: Metadata = {
  // `absolute`: the title already carries the brand, so skip the root layout's
  // "| WebiGeeks Gurugram" template.
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: true, follow: true },
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: "website",
    url: CANONICAL_URL,
    siteName: "WebiGeeks",
    title: "Data Analytics Course in Gurgaon (Sector 14) | Fees & Free Demo",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Data Analytics Course in Gurgaon (Sector 14) | Fees & Free Demo",
    description: DESCRIPTION,
  },
};

/**
 * FAQPage + Course + LocalBusiness structured data for this URL.
 *
 * The FAQ answers come from the same `faqs` array the accordion renders, so the
 * markup can't drift from the visible answers. No aggregateRating on the Course:
 * only one stored review is specific to Data Analytics, and borrowing the
 * institute's general reviews to rate one course is the self-serving markup
 * Google's guidelines rule out. The LocalBusiness node reuses the site-wide
 * organisation facts (same @id as the root layout's), so the address and phone
 * are typed once.
 */
function structuredData() {
  const { "@context": _context, ...organization } = organizationSchema;
  void _context;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "FAQPage",
        "@id": `${CANONICAL_URL}#faq`,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${CANONICAL_URL}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://webigeeks.com/" },
          { "@type": "ListItem", position: 2, name: "Data Analytics Course in Gurugram", item: CANONICAL_URL },
        ],
      },
      {
        "@type": "Course",
        "@id": `${CANONICAL_URL}#course`,
        name: "Data Analytics Course in Gurugram",
        description:
          "A 6-7 month, hands-on Data Analytics program covering Excel, SQL, Python, Pandas, Power BI, Tableau and MongoDB, taught live by a mentor at the Sector-14, Gurugram campus or online.",
        url: CANONICAL_URL,
        inLanguage: "en-IN",
        provider: { "@id": organizationSchema["@id"] },
        offers: [
          {
            "@type": "Offer",
            category: "One-time payment",
            price: 21000,
            priceCurrency: "INR",
            url: `${CANONICAL_URL}#fees`,
          },
          {
            "@type": "Offer",
            category: "Installments",
            price: 23000,
            priceCurrency: "INR",
            url: `${CANONICAL_URL}#fees`,
          },
        ],
        hasCourseInstance: {
          "@type": "CourseInstance",
          courseMode: ["Onsite", "Online"],
          // 1 hour of live class per day plus practice, over 6-7 months.
          courseWorkload: "PT1H",
          location: {
            "@type": "Place",
            name: "WebiGeeks, Sector-14 Gurugram",
            address: organizationSchema.address,
          },
        },
      },
    ],
  };
}

export default async function DataAnalyticsCourseGurugramPage() {
  // Same story selection as the .in page: real, DB-backed testimonials,
  // company-placed ones first, one per student.
  const allTestimonials = await getTestimonials();
  const seenNames = new Set<string>();
  const stories = [...allTestimonials]
    .sort((a, b) => (a.companyPlaced ? 0 : 1) - (b.companyPlaced ? 0 : 1))
    .filter((t) => {
      const key = t.studentName.trim().toLowerCase();
      if (seenNames.has(key)) return false;
      seenNames.add(key);
      return true;
    })
    .slice(0, 6)
    .map((t) => ({
      name: t.studentName,
      outcome: t.companyPlaced ? `${t.designation ? `${t.designation} @ ` : ""}${t.companyPlaced}` : t.courseName,
      quote: t.testimonialText,
    }));

  return (
    <>
      <script
        type="application/ld+json"
        // Server-rendered so crawlers read it from the initial HTML.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }}
      />
      <DataAnalyticsContent stories={stories} />
    </>
  );
}

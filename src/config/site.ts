export const siteConfig = {
  name: "WebiGeeks",
  tagline: "Your AI Skill Partner",
  description:
    "AI-integrated courses in Data Science, Data Analytics, MERN Stack, Python, Power BI, and more. Practical training with 100% job assistance, classroom or online.",
  url: "https://webigeeks.com",
  ogImage: "/images/og-image.jpg",

  contact: {
    phone: "+91 8766367815",
    phone2: "+91 9871257943",
    email: "webigeeksofficial@gmail.com",
    // The WhatsApp Cloud API number, so chats land in the CRM's WhatsApp desk.
    // (8766367815 is a personal number: calls only.)
    whatsapp: "+917827607815",
    address:
      "M-18, Ground Floor, Old DLF Colony, Sector-14, Gurugram, Haryana",
    mapUrl: "https://maps.app.goo.gl/h2T6wqvd4njcGM2K7",
  },

  social: {
    instagram: "https://instagram.com/webigeeks",
    facebook: "https://facebook.com/webigeeks",
    linkedin: "https://linkedin.com/company/webigeeks",
    youtube: "https://youtube.com/@webigeeks",
    twitter: "https://twitter.com/webigeeks",
  },

  courses: [
    "Full Stack / MERN Stack Development",
    "Data Analytics with Python",
    "Data Science",
    "Artificial Intelligence",
    "Python Programming",
    "Power BI",
    "SQL",
    "Java Programming",
    "C/C++",
    "MS Excel",
  ],

  // studentsPlaced deliberately removed — a specific headcount of "placed"
  // students isn't a claim we can stand behind, so it's not tracked as a
  // stat anywhere on the site. Use "students trained" in prose instead,
  // with no attached number.
  stats: {
    yearsExperience: 6,
    courses: 10,
    batchesCompleted: 100,
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** wa.me link to the WhatsApp desk number, optionally with a pre-filled message. */
export const whatsappLink = (text?: string): string =>
  `https://wa.me/${siteConfig.contact.whatsapp.replace(/[^0-9]/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

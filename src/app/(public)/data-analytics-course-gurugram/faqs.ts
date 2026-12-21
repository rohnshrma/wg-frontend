/**
 * The landing page's FAQ content.
 *
 * Extracted from the client component so the server component can emit
 * FAQPage JSON-LD from the *same* source the accordion renders. Structured
 * data that can drift from the visible answers is worse than none — Google
 * treats a mismatch as cloaking.
 */
export const faqs: { q: string; a: string }[] = [
  { q: "Do I need prior knowledge to join the course?", a: "No. You can start from the basics — we begin with Excel fundamentals in Week 1. Already comfortable with Excel? You can start from Phase 2 and skip the fundamentals." },
  { q: "Which is better for me: Data Analytics or Full Stack Development?", a: "Data Analytics suits you if you enjoy working with data and numbers, finding trends, and creating dashboards. Full Stack is better if you enjoy building websites/apps, coding, and backend problem-solving." },
  { q: "How practical are the training sessions?", a: "Very practical. Every major concept is backed by hands-on work: you'll build the dashboard or write the code yourself, with mentor feedback." },
  { q: "What jobs can I get after completing the course?", a: "Roles like Data Analyst, Business Analyst, and Junior Data Scientist. What you get depends on your skills, effort and interviews." },
  { q: "Is placement guaranteed?", a: "No, and no responsible training programme can promise that. We provide 100% job assistance: mock interviews, plus help with your LinkedIn and GitHub profiles." },
  { q: "What's included in the course?", a: "All course materials, projects, mock interviews, LinkedIn and GitHub profile help, and a course certificate. You need your own laptop." },
  { q: "What is the course fee?", a: "₹21,000 if you pay in one go, or ₹23,000 if you pay in installments. Book a free demo class first; our counsellor will confirm your batch timings and the installment plan." },
  { q: "Where is the Gurugram campus?", a: "M-18, Ground Floor, Old DLF Colony, Sector-14, Gurugram, near HUDA City Centre and Sikanderpur metro stations. You can also join the same classes live online." },
  { q: "How much time should I dedicate to the course?", a: "1 hour of live, mentor-led class per day, plus 2-3 hours of self-practice and project work — roughly 15-20 hours/week total. Designed to be manageable alongside a job." },
  { q: "Is this a Data Analyst course?", a: "Yes. This Data Analytics course in Gurugram trains you for Data Analyst and Business Analyst roles: Excel, SQL, Python, Power BI and Tableau, with real projects you can show in interviews." },
  { q: "Is the Gurgaon campus convenient from nearby sectors?", a: "The campus is in Old DLF Colony, Sector 14, Gurgaon, close to Sectors 15, 17, 4 and 7, and a short ride from HUDA City Centre and Sikanderpur metro stations. If travel is hard, you can join the same classes live online." },
  { q: "Can I learn only Power BI or Excel instead of the full course?", a: "Yes. We also run a separate Power BI training and an MS Excel course at the same Sector 14 campus. The Data Analytics course covers both, plus SQL, Python and Tableau, so it suits you better if you want an analyst role." },
  { q: "How long is the course?", a: "6-7 months across 10 modules — Excel, SQL, Python, Pandas, EDA & visualization, advanced analytics (NumPy/Seaborn/SciPy), Power BI, Tableau, MongoDB, and real-world projects. New batches roll every 2 weeks." },
];

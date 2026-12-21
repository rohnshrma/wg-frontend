// Content for every /[course]-course-gurugram landing page. Kept as one
// central data file — rather than 12 separately-authored page.tsx files —
// specifically so sitemap.ts and CourseDetailContent's location-page links
// read from this same list and can't silently drift out of sync with each
// other the way the old hardcoded Footer course list did.
//
// Each entry's `whyChooseUs` and `localFaqs` are written from that course's
// real facts (mode/duration/level, pulled from the production API) —
// not the same four bullets with the course name swapped. The shared
// address/directions/metro-access FAQ lives once in the rendering
// component instead of being repeated here per course, since that's a
// single real fact, not content that needs 12 rewrites.

export interface LocationPageContent {
  courseSlug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  breadcrumbLabel: string;
  h1: string;
  heroPitch: string;
  whyChooseUs: string[];
  localFaqs: { question: string; answer: string }[];
  // Opt-in: render the course's full module-by-module syllabus, projects and
  // career outcomes on the landing page itself (server-rendered, so search
  // engines and AI assistants can read it) instead of only linking to the
  // course page. Off by default so existing location pages are unchanged.
  showSyllabus?: boolean;
  // Optional in-body link to a broader programme page, so single-tool pages
  // (Power BI, Excel, SQL...) pass relevance to the main page for that topic
  // with a descriptive anchor, instead of only through the footer.
  relatedProgramme?: { href: string; lead: string; anchor: string };
}

export const locationPages: LocationPageContent[] = [
  {
    courseSlug: "mern-stack-development",
    path: "/mern-course-gurugram",
    metaTitle: "MERN Stack Course in Gurugram",
    metaDescription:
      "MERN Stack course in Gurugram and online. Go from beginner to job-ready full-stack developer in 7 months with React, Node, Express and MongoDB.",
    breadcrumbLabel: "MERN Course in Gurugram",
    h1: "Become a Job-Ready Full-Stack Developer",
    heroPitch:
      "A 7-month, project-based MERN Stack programme run from our Sector-14 campus — offline for Gurugram-based students, fully online for everyone else, same instructors and curriculum either way.",
    whyChooseUs: [
      "A physical campus in Sector-14 — not just a login link — for students who want in-person mentorship without giving up the option to join online on a busy week.",
      "Batches capped at 15 students, so questions get answered directly instead of queued in a chat window.",
      "The same 16-module, project-heavy curriculum covered on our full MERN Stack course page — HTML through deployment — taught by the same instructors online or in person.",
      "100% job assistance for both classroom and online students: mock interviews, plus help with your LinkedIn and GitHub profiles.",
    ],
    localFaqs: [
      {
        question: "Do you run offline MERN Stack batches in Gurugram, or only online?",
        answer:
          "Both. You can attend the full 7-month MERN Stack programme in person at the Sector-14 campus, or join the same curriculum and instructors fully online with recorded backups — many of our Gurugram students mix both depending on their week.",
      },
      {
        question: "How is the Gurugram batch different from an online-only course?",
        answer:
          "Same curriculum and mentors either way. Offline students at the Gurugram campus get direct in-person doubt-clearing and access to the physical lab; it comes down to whether you'd rather commute to Sector-14 or learn remotely.",
      },
    ],
  },
  {
    courseSlug: "python-programming",
    path: "/python-course-gurugram",
    relatedProgramme: {
      href: "/data-analytics-course-gurugram",
      lead: "Want to use Python for data analysis, alongside Excel, SQL and Power BI? See our",
      anchor: "Data Analytics course in Gurugram",
    },
    metaTitle: "Python Course in Gurugram | Beginner to Advanced Training",
    metaDescription:
      "Python course at our Sector-14, Gurugram campus — offline or online, 2-3 months, basics to OOP, web scraping and automation. Near Sikanderpur & HUDA City Centre metro.",
    breadcrumbLabel: "Python Course in Gurugram",
    h1: "Python Course in Gurugram",
    heroPitch:
      "A 2-3 month Python programme built for absolute beginners and career switchers — from your first line of code to OOP, decorators, web scraping and automation. Offline at our Sector-14 campus or fully online.",
    whyChooseUs: [
      "Built as the entry point for people who've never written code, not a shortened version of a harder course.",
      "Three milestone projects along the way (a logic app, an OOP application, and a final capstone), so you have real, working code to show before the course even ends.",
      "Batches capped at 15 students, offline at our Sector-14 campus for Gurugram-based students, or fully online with recorded backups.",
      "A natural next step into MERN Stack, Data Analytics, or Data Science once you're comfortable — many Python graduates continue with us rather than starting over elsewhere.",
    ],
    localFaqs: [
      {
        question: "I've never coded before — can I really start with Python in Gurugram?",
        answer:
          "Yes — this is the course we built for exactly that. It starts from installing Python and using the command line, not from an assumption you already know how to code. Most of our Gurugram Python batch has been complete beginners.",
      },
      {
        question: "Should I learn Python or jump straight into MERN Stack?",
        answer:
          "If you're an absolute beginner or want the fastest, cheapest path to your first working code, start with Python. If you already know you want to build web applications and don't mind a longer, deeper programme, MERN Stack is the more direct route.",
      },
    ],
  },
  {
    // Must match the live course slug. The course was renamed from
    // "data-analytics" to "data-analytics-with-python"; with the old slug the
    // course lookup returned nothing, so this page silently lost its Course
    // schema, quick facts, syllabus link and student reviews, and the course
    // page lost its link back here.
    courseSlug: "data-analytics-with-python",
    path: "/data-analytics-course-gurugram",
    metaTitle: "Data Analytics Course in Gurugram | Excel, SQL, Python, Power BI",
    metaDescription:
      "Data Analytics course at WebiGeeks, Sector-14, Gurugram: Excel, SQL, Python, Power BI & Tableau. 6-7 months, offline or online, 10 modules, 5 real projects. Free demo.",
    breadcrumbLabel: "Data Analytics Course in Gurugram",
    h1: "Data Analytics Course in Gurugram",
    heroPitch:
      "WebiGeeks runs a 6-7 month Data Analytics course from its Sector-14, Gurugram campus and online. You start at Excel fundamentals and build up through SQL, Python (Pandas, NumPy, Matplotlib, Seaborn), statistics, Power BI and Tableau, finishing with five portfolio projects. It suits people moving into data roles from a non-programming background as much as career switchers who already code.",
    whyChooseUs: [
      "Starts from Excel, not Python — built for people whose background is business, finance, or operations, not computer science, and who need the full analytics stack, not just one tool.",
      "Covers Power BI and Tableau inside the same programme, so you graduate able to actually build the dashboards analytics roles are hired to produce, not just describe them.",
      "SQL is taught properly, from table design and JOINs through subqueries, CTEs and window functions like ROW_NUMBER, RANK, LAG and LEAD — the queries data analyst interviews actually test.",
      "Statistics is taught inside the course, not assumed: descriptive statistics, distributions, hypothesis testing, t-tests, chi-square and ANOVA with Python and SciPy.",
      "Five portfolio projects, including retail, finance, healthcare and e-commerce case studies, published to GitHub with documented notebooks and dashboards.",
      "Batches capped at 15 students, offline at our Sector-14 campus or fully online, with the same instructor and the same real business case studies either way.",
      "100% job assistance on top of the technical training: mock interviews, plus help with your LinkedIn and GitHub profiles. It is assistance, not a job guarantee.",
    ],
    localFaqs: [
      {
        question: "I have a non-technical background — can I still do Data Analytics in Gurugram?",
        answer:
          "Yes — the course is structured to start from Excel basics precisely because most of our Gurugram Data Analytics students come from business, commerce, or operations backgrounds, not computer science.",
      },
      {
        question: "What's the difference between this and the Data Science course?",
        answer:
          "Data Analytics focuses on extracting and communicating insight from existing data — Excel, SQL, Power BI, Tableau — and is a beginner-level course. Data Science goes further into building predictive models with Python, machine learning, and deep learning, and assumes some existing programming comfort.",
      },
      {
        question: "In what order are the tools taught?",
        answer:
          "Excel first, then SQL, then core Python, Pandas, exploratory analysis with Matplotlib, and NumPy, Seaborn and statistics. After a real-world projects module come Power BI, Tableau and finally MongoDB for NoSQL data. Each module builds on the one before it.",
      },
      {
        question: "Do I need to be good at maths to learn data analytics?",
        answer:
          "No advanced maths is assumed. The statistics a data analyst uses — averages and spread, distributions, hypothesis tests and correlation — is taught inside the course, with Python doing the calculations.",
      },
      {
        question: "Will I learn both Power BI and Tableau?",
        answer:
          "Yes. Power BI covers Power Query, star-schema data models, DAX measures and published dashboards, including AI visuals like Decomposition Tree and Key Influencers. Tableau covers multi-sheet dashboards, actions, parameters, LOD expressions and Story Points.",
      },
      {
        question: "What projects will I build?",
        answer:
          "An end-to-end data analysis with an executive-ready report, business case studies in retail, finance, healthcare and e-commerce using SQL, Python and BI tools, a Power BI dashboard with DAX, a Tableau story, and a published GitHub portfolio of documented notebooks and dashboards.",
      },
      {
        question: "Which jobs can I apply for after the course?",
        answer:
          "Typical roles are Data Analyst, Business Analyst, BI Developer, Analytics Consultant and Junior Data Scientist. We help with your resume, LinkedIn and GitHub profiles and run mock interviews, but we do not promise or guarantee a job.",
      },
      {
        question: "Can working professionals join the Data Analytics course?",
        answer:
          "Yes. Batches run in the morning, afternoon and at weekends, and you can attend at the Sector-14 campus or fully online, so you can fit it around a job.",
      },
      {
        question: "Can I do this Data Analytics course online from outside Gurugram?",
        answer:
          "Yes. The online batches follow the same curriculum with the same instructor, with recorded backups, so students across Delhi NCR, Haryana and the rest of India can join.",
      },
      {
        question: "How do I get the fee details?",
        answer:
          "Our counsellor confirms the fee for your batch and mode. Book a free demo class, held on Saturdays and Sundays, and they will explain everything.",
      },
    ],
    showSyllabus: true,
  },
  {
    courseSlug: "power-bi",
    path: "/power-bi-training-gurugram",
    relatedProgramme: {
      href: "/data-analytics-course-gurugram",
      lead: "Want Power BI as part of a complete analyst skill set, with Excel, SQL, Python and Tableau? See our full",
      anchor: "Data Analytics course in Gurugram",
    },
    metaTitle: "Power BI Training in Gurugram | Dashboards & DAX",
    metaDescription:
      "Power BI training at our Sector-14, Gurugram campus — DAX, data modeling, real dashboards, certification. 2 months, offline or online.",
    breadcrumbLabel: "Power BI Training in Gurugram",
    h1: "Power BI Training in Gurugram",
    heroPitch:
      "A focused, 2-month Power BI programme at our Sector-14 campus for working professionals who need one specific, high-demand skill — DAX, data modeling, and real interactive dashboards — without committing to a multi-month career-change course.",
    whyChooseUs: [
      "A short, specific upskilling course, not a repackaged slice of our full Data Analytics programme — built for people who already have a job and want one tool mastered well.",
      "Goes beyond basic charting into DAX measures, star-schema data modeling, and the AI visuals (Decomposition Tree, Key Influencers) that separate a working analyst from someone who's only used the drag-and-drop features.",
      "Offline at our Sector-14 campus or fully online — either way you leave with real dashboards built on real business data, not a template.",
      "A certification on completion, which matters for Power BI specifically since it's often the credential that gets checked in interviews for BI-analyst roles in Gurugram's corporate offices.",
    ],
    localFaqs: [
      {
        question: "Is this course enough on its own, or do I need the full Data Analytics course first?",
        answer:
          "Power BI Training stands alone — it's built for people who want this one tool, not the full Excel-to-Tableau analytics stack. If you later want the broader programme, our Data Analytics course covers Power BI as one module within it.",
      },
      {
        question: "Can working professionals in Gurugram fit this course around a full-time job?",
        answer:
          "Yes — it's a short, 2-month programme specifically because most Power BI students already have a job. Both offline (Sector-14 campus) and online formats are available; ask us about current batch timings when you enquire.",
      },
    ],
  },
  {
    courseSlug: "data-science",
    path: "/data-science-course-gurugram",
    relatedProgramme: {
      href: "/data-analytics-course-gurugram",
      lead: "New to data and want a beginner-friendly start before Machine Learning? See our",
      anchor: "Data Analytics course in Gurugram",
    },
    metaTitle: "Data Science Course in Gurugram | ML & Deep Learning",
    metaDescription:
      "Data Science course at our Sector-14, Gurugram campus — Python, ML, Deep Learning, NLP, GenAI. 4 months, offline or online, production model deployment.",
    breadcrumbLabel: "Data Science Course in Gurugram",
    h1: "Data Science Course in Gurugram",
    heroPitch:
      "A 4-month, intermediate-level Data Science programme at our Sector-14 campus — Machine Learning, Deep Learning, NLP, and Generative AI, ending in a capstone project deployed the way production models actually get shipped, not left in a notebook.",
    whyChooseUs: [
      "An intermediate-level course, not a beginner one — built for people with some existing Python comfort who are ready to go straight into regression, classification, and neural networks rather than repeating programming basics.",
      "Covers the full modern stack in one programme: classical ML, deep learning (CNNs, RNNs, transfer learning), NLP, and practical GenAI/prompt engineering.",
      "Ends with real deployment — Flask/FastAPI, Docker basics, cloud deployment — so the capstone project is a working, shippable thing, not just a trained model file.",
      "Offline at our Sector-14 campus or fully online, with direct mentor access either way given our small batch sizes.",
    ],
    localFaqs: [
      {
        question: "Do I need Python experience before starting Data Science in Gurugram?",
        answer:
          "Basic programming knowledge helps but isn't mandatory — the course does start from Python fundamentals for data science before moving into statistics and ML, so a genuine beginner can follow it, though it moves faster than our dedicated Python course.",
      },
      {
        question: "Is this the same as the Artificial Intelligence course?",
        answer:
          "No — Data Science is the broader, intermediate-level foundation (statistics, ML, an intro to deep learning and NLP). Artificial Intelligence is our advanced course, going deeper into computer vision, transformer architectures, and generative AI, and is a natural next step after Data Science rather than a substitute for it.",
      },
    ],
  },
  {
    courseSlug: "artificial-intelligence",
    path: "/ai-course-gurugram",
    metaTitle: "AI Course in Gurugram | Neural Networks to GenAI",
    metaDescription:
      "Advanced Artificial Intelligence training at our Sector-14, Gurugram campus — Computer Vision, NLP, Transformers, Generative AI. 5 months, hybrid.",
    breadcrumbLabel: "AI Course in Gurugram",
    h1: "Artificial Intelligence Course in Gurugram",
    heroPitch:
      "Our most advanced programme, run from the Sector-14 campus — 5 months deep into Computer Vision, NLP and Transformer architectures, Generative AI, and Reinforcement Learning, for students who already have a Data Science or equivalent ML foundation.",
    whyChooseUs: [
      "An advanced-level course by design — not a rebrand of Data Science, but the deeper programme for people who already have that foundation and want to specialise.",
      "Genuinely current curriculum: GANs, diffusion models, LLM fine-tuning, and practical LangChain/Hugging Face work, alongside the classical CNN/object-detection/NLP fundamentals.",
      "Reinforcement Learning is covered as its own module (Q-Learning, policy gradients, deep RL) — a topic most local institutes at this level skip entirely.",
      "Small batches at the Sector-14 campus or online, which matters more at this level than at the beginner courses, since advanced material needs faster individual feedback.",
    ],
    localFaqs: [
      {
        question: "Do I need to complete the Data Science course first?",
        answer:
          "Not formally required, but strongly recommended — this course assumes real comfort with Python and ML fundamentals from day one. Our Data Science course is the natural, and easiest, path in if you're starting from a general programming background.",
      },
      {
        question: "Is this course available offline at the Gurugram campus?",
        answer:
          "Yes — it's a hybrid programme, so you can attend in person at Sector-14 or join online, with the same instructors and project work either way.",
      },
    ],
  },
  {
    courseSlug: "sql",
    path: "/sql-course-gurugram",
    relatedProgramme: {
      href: "/data-analytics-course-gurugram",
      lead: "Want SQL as part of a complete analyst skill set, with Excel, Python, Power BI and Tableau? See our full",
      anchor: "Data Analytics course in Gurugram",
    },
    metaTitle: "SQL Course in Gurugram | Joins to Window Functions",
    metaDescription:
      "SQL training at our Sector-14, Gurugram campus — joins, subqueries, window functions, CTEs. 6 weeks, offline or online, 100+ practice problems.",
    breadcrumbLabel: "SQL Course in Gurugram",
    h1: "SQL Course in Gurugram",
    heroPitch:
      "A focused 6-week SQL course at our Sector-14 campus — from SELECT statements through window functions and CTEs — built for a fast, specific outcome: real SQL fluency for interviews and on-the-job work, not a semester-long detour.",
    whyChooseUs: [
      "Short by design — the fastest way to get one concrete, interview-tested skill rather than a multi-month commitment.",
      "Goes past basic SELECT/WHERE into the material that actually differentiates candidates in interviews: window functions (ROW_NUMBER, RANK, LAG/LEAD) and recursive CTEs.",
      "100+ practice problems on real databases, not just slides — the kind of repetition that makes syntax stick before an interview, not just during the class.",
      "Offline at our Sector-14 campus or fully online — a 6-week course fits around a job search or a current job either way.",
    ],
    localFaqs: [
      {
        question: "Can I finish this course before an upcoming job interview?",
        answer:
          "That's exactly what it's built for — 6 weeks, focused specifically on the SQL concepts (joins, subqueries, window functions) that come up most often in technical interviews, not a broad database-theory course.",
      },
      {
        question: "Do I need any prior database experience?",
        answer:
          "No — the course starts from relational database fundamentals (tables, keys, normalisation) before moving into query writing, so complete beginners can follow it.",
      },
    ],
  },
  {
    courseSlug: "java-programming",
    path: "/java-course-gurugram",
    metaTitle: "Java Course in Gurugram | Core to Advanced",
    metaDescription:
      "Java programming course at our Sector-14, Gurugram campus or online — OOP, Collections, JDBC and Swing, with two projects. 3 months.",
    breadcrumbLabel: "Java Course in Gurugram",
    h1: "Java Course in Gurugram",
    heroPitch:
      "A 3-month Java programme at our Sector-14 campus or live online — OOP fundamentals through Collections, exception and file handling, JDBC and desktop apps with Swing.",
    whyChooseUs: [
      "Classroom at our Sector-14 campus or live online — the same curriculum either way.",
      "Ends with two complete projects, a Student Management System and a Banking System. Want Spring Boot too? Ask about Java Full Stack.",
      "Interview-ready curriculum — Collections, multithreading, and JDBC are exactly the areas Java interviews probe, not a generic syntax tour.",
      "Small in-person batches mean direct instructor time on the parts of Java (memory model, concurrency) that are hard to self-teach from documentation alone.",
    ],
    localFaqs: [
      {
        question: "Is the Java course available online, or only at the Gurugram campus?",
        answer:
          "Both. You can attend in person at our Sector-14 campus or join live online.",
      },
      {
        question: "Does this course cover Spring Boot?",
        answer:
          "Spring Boot is part of Java Full Stack. This course gives you the core and advanced Java foundation it needs.",
      },
    ],
  },
  {
    courseSlug: "c-cpp-programming",
    path: "/c-cpp-course-gurugram",
    metaTitle: "C / C++ Course in Gurugram | DSA Foundations",
    metaDescription:
      "C/C++ programming classes at our Sector-14, Gurugram campus or online — pointers, memory management, OOP and STL. 2 months.",
    breadcrumbLabel: "C / C++ Course in Gurugram",
    h1: "C / C++ Course in Gurugram",
    heroPitch:
      "A 2-month C/C++ course at our Sector-14 campus or live online, focused on the fundamentals — pointers, memory management, OOP and the STL — that everything else in software engineering is built on.",
    whyChooseUs: [
      "Classroom or live online, with your doubts cleared as you go — pointers and manual memory management are hard to absorb from a video alone.",
      "An accessible entry point for engineering students who want strong fundamentals before tackling interview prep.",
      "STL coverage alongside core C/C++ — the standard library knowledge that's assumed, not taught, in most competitive-programming and DSA courses elsewhere.",
      "A genuine foundation course — most of our Gurugram students take this before or alongside a DSA/interview-prep track, not as a standalone career course.",
    ],
    localFaqs: [
      {
        question: "Is this a beginner course, or do I need prior programming experience?",
        answer:
          "Beginner-level — it's designed as a foundations course, so no prior programming experience is assumed.",
      },
      {
        question: "Will this course prepare me for coding interviews and DSA rounds?",
        answer:
          "It builds the foundation DSA interview prep is built on — pointers, memory management, and the STL — rather than being a DSA/interview-prep course itself. Most students treat it as the first step before dedicated interview preparation.",
      },
    ],
  },
  {
    courseSlug: "ms-excel",
    path: "/ms-excel-course-gurugram",
    relatedProgramme: {
      href: "/data-analytics-course-gurugram",
      lead: "Ready to go beyond Excel into SQL, Python, Power BI and Tableau? See our full",
      anchor: "Data Analytics course in Gurugram",
    },
    metaTitle: "MS Excel Course in Gurugram | Business Analysis",
    metaDescription:
      "MS Excel training in Gurugram or online — formulas, PivotTables, Power Query, DAX and dashboards, basic to advanced. 2 months.",
    breadcrumbLabel: "MS Excel Course in Gurugram",
    h1: "MS Excel Course for Gurugram Professionals",
    heroPitch:
      "A 2-month Excel course, basic to advanced, at our Sector-14 campus or live online — formulas, PivotTables, Power Query, DAX and business dashboards.",
    whyChooseUs: [
      "Classroom or live online, so working professionals can choose what fits their week.",
      "Starts from the basics and goes all the way to Power Query, data modelling and DAX.",
      "Goes past basic formulas into PivotTables, Power Query and dashboards — the Excel skills that get noticed in business and data roles.",
      "Real business templates and scenarios, not generic practice files, since most students are applying this directly to a current job.",
    ],
    localFaqs: [
      {
        question: "Is there an offline batch at the Gurugram campus for Excel?",
        answer:
          "Yes. You can attend at our Sector-14 campus or join live online.",
      },
      {
        question: "Is this enough to move into a data analyst role, or should I take Data Analytics instead?",
        answer:
          "This course is a strong, fast upgrade to your existing Excel skills. If you're aiming to move into a data analyst role specifically, our Data Analytics course covers Excel as its first module before going into SQL, Python, and Power BI — a bigger commitment but a more complete path into that career.",
      },
    ],
  },
  {
    courseSlug: "react-js",
    path: "/react-course-gurugram",
    metaTitle: "React JS Course in Gurugram | Modern Frontend",
    metaDescription:
      "React.js training at our Sector-14, Gurugram campus — hooks, Redux Toolkit, routing, real project builds. 6 weeks, offline or online.",
    breadcrumbLabel: "React JS Course in Gurugram",
    h1: "React JS Course in Gurugram",
    heroPitch:
      "A focused, 6-week React.js course at our Sector-14 campus for developers who already know JavaScript and want modern frontend skills specifically — hooks, Redux Toolkit, and routing — without the full MERN Stack's backend modules.",
    whyChooseUs: [
      "An intermediate-level, React-only course — for developers who already have JavaScript fundamentals and want frontend depth quickly, rather than starting over with our full-stack MERN programme.",
      "Covers the modern React ecosystem specifically: hooks, custom hooks, Redux Toolkit and RTK Query, and React Router — not the older class-component patterns still taught in a lot of legacy course material.",
      "Real project builds, not isolated exercises — the same project-based approach as our full MERN course, scoped to frontend only.",
      "Offline at our Sector-14 campus or fully online, in a compact enough format to fit around an existing job or ongoing studies.",
    ],
    localFaqs: [
      {
        question: "Do I need to know JavaScript before taking this course?",
        answer:
          "Yes — this is an intermediate-level, React-specific course that assumes JavaScript fundamentals. If you're starting from zero, our Python course or the full MERN Stack programme (which teaches JavaScript from scratch) are better starting points.",
      },
      {
        question: "How is this different from the React module inside the MERN Stack course?",
        answer:
          "Same core React content, but this course is scoped and paced for developers who only want frontend skills right now — 6 weeks instead of 7 months — without the Node.js, Express, and MongoDB backend modules the full MERN programme includes.",
      },
    ],
  },
  {
    courseSlug: "typescript",
    path: "/typescript-course-gurugram",
    metaTitle: "TypeScript Course in Gurugram | Type-Safe JavaScript",
    metaDescription:
      "TypeScript training at our Sector-14, Gurugram campus for JS developers — generics, interfaces, React & Node integration. 4 weeks, offline or online.",
    breadcrumbLabel: "TypeScript Course in Gurugram",
    h1: "TypeScript Course in Gurugram",
    heroPitch:
      "A compact, 4-week TypeScript course at our Sector-14 campus for working JavaScript developers — type annotations, generics, and interfaces through to using TypeScript in real React and Node.js codebases.",
    whyChooseUs: [
      "Our shortest technical course — built for developers who already write JavaScript daily and need TypeScript specifically, not a general programming course.",
      "Goes beyond basic type annotations into generics, utility types (Partial, Pick, Omit), and typing real React props and Node/Express backends — the parts that trip up developers moving from plain JS.",
      "Small batches at the Sector-14 campus or online, which matters for a fast-paced, intermediate-level course like this one.",
      "A natural pairing with our MERN Stack or React JS courses for developers who want to add type safety to a stack they're already learning.",
    ],
    localFaqs: [
      {
        question: "Is TypeScript hard to learn if I already know JavaScript?",
        answer:
          "It's a fast add-on for a working JavaScript developer — most of the course is about the type system layered on top of syntax you already know, which is why it's a 4-week course rather than a multi-month one.",
      },
      {
        question: "Should I learn TypeScript before or after MERN Stack?",
        answer:
          "Either order works. Some Gurugram students take this after MERN Stack to add type safety to what they've already built; others take it alongside React JS if they're frontend-focused. It assumes JavaScript fundamentals either way, so it isn't a first course for someone starting from zero.",
      },
    ],
  },
];

export function getLocationPageContent(courseSlug: string): LocationPageContent | undefined {
  return locationPages.find((p) => p.courseSlug === courseSlug);
}

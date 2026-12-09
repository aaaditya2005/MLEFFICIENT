const SITE_CONFIG_KEY = "ml-efficient-site-config";

export type ProblemStatement = { title: string; description: string; url: string; released: boolean };

export type PastEvent = {
  name: string;
  description: string;
  registrations: string;
  participants?: string;
  image: string;
  tags: string[];
};

export type AboutFeature = {
  title: string;
  description: string;
  icon: "brain" | "bot" | "cpu" | "zap";
};

export type ScheduleSession = {
  time: string;
  title: string;
  description: string;
  icon: string;
};

export type ScheduleDay = {
  day: string;
  offset: number;
  format: string;
  sessions: ScheduleSession[];
};

export type RegistrationStatus = "soon" | "upcoming" | "open" | "closed";

export type SiteConfig = {
  edition: string;
  registrationStart: string;
  registrationEnd: string;
  registrationMode: "automatic" | "open" | "closed";
  firstDayDate: string;
  secondDayDate: string;
  resultsAnnouncement: string;
  googleFormUrl: string;
  location: string;
  problemStatements: ProblemStatement[];
  participantCount: string;
  aboutTitle: string;
  aboutDescription: string;
  topics: string[];
  aboutFeatures: AboutFeature[];
  pastEvents: PastEvent[];
};

export const defaultSchedule: ScheduleDay[] = [
  {
    day: "Day 0",
    offset: -1,
    format: "Online",
    sessions: [
      { time: "7:00 PM - 9:00 PM", title: "Installation & AI/ML Basics", description: "Install the libraries and get oriented with the basic AI/ML pipeline.", icon: "setup" },
    ],
  },
  {
    day: "Day 1",
    offset: 0,
    format: "Offline",
    sessions: [
      { time: "9:00 AM - 1:00 PM", title: "Machine Learning & Deep Learning Concepts", description: "Work through the core concepts and practical foundations of ML and DL.", icon: "brain" },
      { time: "3:00 PM - 6:00 PM", title: "ML Projects & RAG Foundations", description: "Apply ML and DL concepts in hands-on projects, then explore the basics of RAG. Hackathon problem statements are released at the end of the session.", icon: "code" },
    ],
  },
  {
    day: "Day 2",
    offset: 1,
    format: "Offline",
    sessions: [
      { time: "9:00 AM - 12:00 PM", title: "RAG & Agentic AI Projects", description: "Build guided projects with RAG and agentic AI, completing the workshop learning before the afternoon hackathon.", icon: "bot" },
      { time: "2:00 PM - 6:00 PM", title: "Hackathon Build Session", description: "Build and prepare your project for judging.", icon: "cpu" },
      { time: "6:00 PM - 8:00 PM", title: "Project Evaluation", description: "Judges evaluate hackathon submissions.", icon: "award" },
    ],
  },
];

export const defaultConfig: SiteConfig = {
  edition: "4.0",
  registrationStart: "2026-12-09T00:00",
  registrationEnd: "2027-01-23T09:00",
  registrationMode: "automatic",
  firstDayDate: "2027-01-23",
  secondDayDate: "2027-01-24",
  resultsAnnouncement: "2027-01-26T18:00",
  googleFormUrl: "",
  location: "MAB (Main Academic Building), NIT Durgapur",
  problemStatements: [],
  participantCount: "250+",
  aboutTitle: "What is ML Efficient 4.0?",
  aboutDescription: "ML Efficient is a two-day workshop and hackathon organized by the R&D Cell, CCA - NIT Durgapur, with an online setup session on the evening before. Learn Python, Machine Learning, Deep Learning, RAG, and Agentic AI, then put your skills to work in the hackathon.",
  topics: ["Python", "Machine Learning", "Deep Learning", "RAG", "Agentic AI", "Hackathon"],
  aboutFeatures: [
    { title: "Python, ML & DL", description: "Build practical foundations in Python, Machine Learning, and Deep Learning.", icon: "brain" },
    { title: "RAG & Agentic AI", description: "Explore retrieval-augmented generation and agentic AI workflows.", icon: "bot" },
    { title: "Hackathon", description: "Apply what you learn to a project based on released problem statements.", icon: "cpu" },
    { title: "Project Evaluation", description: "Present your work to judges and follow the results announcement online.", icon: "zap" },
  ],
  pastEvents: [
    { name: "ML Efficient 1.0", description: "Our inaugural edition introduced students to Machine Learning fundamentals, data preprocessing, and their first ML models.", registrations: "100+", image: "/assets/ml-efficient-1.0.jpe", tags: ["ML Fundamentals", "Data Science", "Python Basics"] },
    { name: "ML Efficient 2.0", description: "The second edition explored neural networks, computer vision, and practical AI project development.", registrations: "200+", image: "/assets/ml-efficient-2.0.jpe", tags: ["Deep Learning", "Computer Vision", "AI Projects"] },
    { name: "ML Efficient 3.0", description: "A two-day AI and machine learning event featuring hands-on sessions across machine learning, computer vision, NLP, and generative AI.", registrations: "100+", image: "/assets/ml-efficient-3.0.png", tags: ["Machine Learning", "Computer Vision", "Generative AI", "NLP"] },
  ],
};

function mergePastEvents(savedEvents?: PastEvent[]) {
  const events = (savedEvents?.length ? savedEvents : defaultConfig.pastEvents).map((event) => ({
    ...event,
    registrations: event.name === "ML Efficient 2.0" ? "200+" : event.registrations || event.participants || "0+",
  }));
  const existingNames = new Set(events.map((event) => event.name));
  return [...events, ...defaultConfig.pastEvents.filter((event) => !existingNames.has(event.name))];
}

function migrateEditionText(value: string | undefined, fallback: string) {
  return (value || fallback).replace(/ML Efficient 3\.0/g, "ML Efficient 4.0").replace(/3\.0/g, "4.0");
}

export function loadConfig(): SiteConfig {
  try {
    const saved = localStorage.getItem(SITE_CONFIG_KEY);
    if (!saved) return defaultConfig;
    return mergeConfig(JSON.parse(saved) as Partial<SiteConfig>);
  } catch {
    return defaultConfig;
  }
}

export function mergeConfig(parsed: Partial<SiteConfig>): SiteConfig {
  return {
    ...defaultConfig,
    ...parsed,
    edition: "4.0",
    aboutTitle: migrateEditionText(parsed.aboutTitle, defaultConfig.aboutTitle),
    aboutDescription: migrateEditionText(parsed.aboutDescription, defaultConfig.aboutDescription),
    topics: parsed.topics?.length ? parsed.topics : defaultConfig.topics,
    aboutFeatures: parsed.aboutFeatures?.length ? parsed.aboutFeatures : defaultConfig.aboutFeatures,
    pastEvents: mergePastEvents(parsed.pastEvents),
    problemStatements: parsed.problemStatements?.map((statement) => ({
      ...statement,
      description: statement.description || "",
    })) || defaultConfig.problemStatements,
  };
}

export function dateAtOffset(firstDayDate: string, offset: number) {
  const date = new Date(`${firstDayDate}T00:00:00`);
  date.setDate(date.getDate() + offset);
  return date;
}

export function formatLongDate(date: Date) {
  return date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

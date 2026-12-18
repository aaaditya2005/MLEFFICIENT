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
      { time: "7:00 PM - 9:00 PM", title: "Installation & AI/ML Basics", description: "Set up required libraries and learn the core AI/ML pipeline.", icon: "setup" },
    ],
  },
  {
    day: "Day 1",
    offset: 0,
    format: "Offline",
    sessions: [
      { time: "9:00 AM - 1:00 PM", title: "ML & Deep Learning", description: "Core concepts and hands-on foundations of ML and DL.", icon: "brain" },
      { time: "3:00 PM - 6:00 PM", title: "ML Projects & RAG", description: "Build ML/DL projects and explore RAG. Problem statements release at session end.", icon: "code" },
    ],
  },
  {
    day: "Day 2",
    offset: 1,
    format: "Offline",
    sessions: [
      { time: "9:00 AM - 12:00 PM", title: "RAG & Agentic AI", description: "Guided RAG and agentic AI projects ahead of the hackathon.", icon: "bot" },
      { time: "2:00 PM - 6:00 PM", title: "Hackathon Build", description: "Build and finalize your project for judging.", icon: "cpu" },
      { time: "6:00 PM - 8:00 PM", title: "Project Evaluation", description: "Live judging of hackathon submissions.", icon: "award" },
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
  aboutDescription: "A 2-day AI/ML workshop and hackathon by R&D Cell, CCA - NIT Durgapur, with an online Day 0 setup. Learn Python, ML, DL, RAG, and Agentic AI, then build in the hackathon.",
  topics: ["Python", "Machine Learning", "Prompt Engineering", "RNN", "CNN", "Neural Networks", "Deep Learning", "RAG", "Agentic AI", "NLP", "Computer Vision",],
  aboutFeatures: [
    { title: "Python, ML & DL", description: "Practical foundations in Python, Machine Learning, and Deep Learning.", icon: "brain" },
    { title: "RAG & Agentic AI", description: "Build retrieval-augmented generation and agentic AI workflows.", icon: "bot" },
    { title: "Hackathon", description: "Solve real problem statements in a focused build sprint.", icon: "cpu" },
    { title: "Project Evaluation", description: "Demo to judges; results announced online.", icon: "zap" },
  ],
  pastEvents: [
    { name: "ML Efficient 1.0", description: "Inaugural edition covering ML fundamentals, data preprocessing, and first ML models.", registrations: "100+", image: "/assets/ml-efficient-1.0.jpe", tags: ["ML Fundamentals", "Data Science", "Python Basics"] },
    { name: "ML Efficient 2.0", description: "Explored neural networks, computer vision, and practical AI project building.", registrations: "200+", image: "/assets/ml-efficient-2.0.jpe", tags: ["Deep Learning", "Computer Vision", "AI Projects"] },
    { name: "ML Efficient 3.0", description: "Two-day event with hands-on sessions in ML, computer vision, NLP, and GenAI.", registrations: "100+", image: "/assets/ml-efficient-3.0.png", tags: ["Machine Learning", "Computer Vision", "Generative AI", "NLP"] },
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

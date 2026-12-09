import { Award, BrainCircuit, Bot, Code2, Cpu, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import type { ScheduleDay } from "./siteConfig";

type DatedScheduleDay = ScheduleDay & { date: string };

type EventScheduleSectionProps = {
  schedule: DatedScheduleDay[];
  resultsAnnouncement: Date;
};

const sessionIcons: Record<string, LucideIcon> = {
  setup: Wrench,
  brain: BrainCircuit,
  bot: Bot,
  code: Code2,
  cpu: Cpu,
  spark: Sparkles,
  award: Award,
};

export default function EventScheduleSection({ schedule, resultsAnnouncement }: EventScheduleSectionProps) {
  return (
    <section className="section reveal timeline-section" id="timeline">
      <div className="section-heading">
        <span>Event Schedule</span>
        <h2>Event <em>Timeline</em></h2>
        <p>An online evening session followed by two days of workshops, project building, and hackathon evaluation.</p>
      </div>
      {schedule.map((day) => (
        <div className="schedule-day" key={day.day}>
          <h3>{day.day} <small>{day.format}</small></h3>
          <span>{day.date}</span>
          <div className="timeline-list">
            {day.sessions.map((session) => {
              const Icon = sessionIcons[session.icon] || Code2;
              return (
                <article className="timeline-item" key={session.title}>
                  <i />
                  <div className="session-icon"><Icon /></div>
                  <b className="session-time">{session.time}</b>
                  <div className="session-copy"><h4>{session.title}</h4><p>{session.description}</p></div>
                </article>
              );
            })}
          </div>
        </div>
      ))}
      <p className="results-note"><Award size={18} /> Results will be announced online on <b>{resultsAnnouncement.toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })}</b>.</p>
    </section>
  );
}

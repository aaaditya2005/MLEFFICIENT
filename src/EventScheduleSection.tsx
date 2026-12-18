import { useState } from "react";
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
  const [selectedDay, setSelectedDay] = useState<string>("all");

  const visibleDays = selectedDay === "all"
    ? schedule
    : schedule.filter((day) => day.day === selectedDay);

  return (
    <section className="section reveal timeline-section" id="timeline">
      <div className="section-heading">
        <span>Mission Briefing</span>
        <h2 className="doom-heading">Event <em>Timeline</em></h2>
        <p>An online evening setup followed by two days of hands-on workshops, project building, and hackathon evaluation.</p>
      </div>

      <div className="timeline-filter" role="tablist" aria-label="Filter schedule by day">
        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === "all"}
          className={selectedDay === "all" ? "active" : ""}
          onClick={() => setSelectedDay("all")}
        >
          All Days ({schedule.length})
        </button>
        {schedule.map((day) => (
          <button
            type="button"
            role="tab"
            key={day.day}
            aria-selected={selectedDay === day.day}
            className={selectedDay === day.day ? "active" : ""}
            onClick={() => setSelectedDay(day.day)}
          >
            {day.day} · {day.format}
          </button>
        ))}
      </div>

      <div className="timeline-days-grid">
        {visibleDays.map((day) => (
          <div className="schedule-day glass-panel" key={day.day}>
            <div className="schedule-day-header">
              <div className="schedule-day-title">
                <h3>{day.day}</h3>
                <span className={`format-pill ${day.format.toLowerCase() === "online" ? "is-online" : "is-offline"}`}>
                  {day.format}
                </span>
              </div>
              <span className="schedule-day-date">{day.date}</span>
            </div>

            <div className="timeline-list">
              {day.sessions.map((session, idx) => {
                const Icon = sessionIcons[session.icon] || Code2;
                return (
                  <article className="timeline-item" key={session.title}>
                    <i />
                    <div className="session-icon"><Icon /></div>
                    <div className="session-meta">
                      <span className="session-step">0{idx + 1}</span>
                      <b className="session-time">{session.time}</b>
                    </div>
                    <div className="session-copy">
                      <h4>{session.title}</h4>
                      <p>{session.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="results-note glass-panel">
        <Award size={18} />
        <span>
          Results will be announced online on{" "}
          <b>{resultsAnnouncement.toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })}</b>.
        </span>
      </p>
    </section>
  );
}

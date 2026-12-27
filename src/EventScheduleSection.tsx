import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Award, BrainCircuit, Bot, Code2, Cpu, Wrench, type LucideIcon } from "lucide-react";
import { useNeuralFlow } from "./useNeuralFlow";
import { SessionFlow } from "./SessionFlow";
import { CalendarButton } from "./SessionCalendar";
import { sessionTime } from "./calendar";
import "./SessionFlow.css";
import { formatLongDate, type ScheduleDay } from "./siteConfig";

type DatedScheduleDay = ScheduleDay & { date: Date };

type EventScheduleSectionProps = {
  schedule: DatedScheduleDay[];
  resultsAnnouncement: Date;
  location: string;
  edition: string;
};

const sessionIcons: Record<string, LucideIcon> = {
  setup: Wrench,
  brain: BrainCircuit,
  bot: Bot,
  code: Code2,
  cpu: Cpu,
  award: Award,
};

export default function EventScheduleSection({ schedule, resultsAnnouncement, location, edition }: EventScheduleSectionProps) {
  const [selectedDay, setSelectedDay] = useState<string>("all");
  const stackRef = useRef<HTMLDivElement>(null);

  useNeuralFlow(stackRef, selectedDay);

  const visibleDays = selectedDay === "all"
    ? schedule
    : schedule.filter((day) => day.day === selectedDay);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;

    const targets = Array.from(stack.querySelectorAll<HTMLElement>(".nn-scroll-item"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "40px 0px -20px 0px" },
    );

    const triggerBottom = window.innerHeight - 20;
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top <= triggerBottom) {
        el.classList.add("in-view");
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [selectedDay, visibleDays.length]);

  return (
    <section className="section reveal timeline-section" id="timeline">
      <div className="section-heading">
        <span>Architecture</span>
        <h2 className="doom-heading">Event <em>Timeline</em></h2>
        <p>Online Day 0 setup followed by two days of workshops and hackathon evaluation.</p>
      </div>

      <div className="timeline-filter" role="tablist" aria-label="Filter schedule by day">
        <button
          type="button"
          role="tab"
          aria-selected={selectedDay === "all"}
          className={selectedDay === "all" ? "active" : ""}
          onClick={() => setSelectedDay("all")}
        >
          All Layers ({schedule.length})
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

      <div className="nn-stack" ref={stackRef}>
        {visibleDays.map((day) => (
          <div className="nn-layer-block nn-scroll-item" key={`${selectedDay}-${day.day}`}>
            <div className="nn-layer glass-panel">
              <div className="nn-layer-edge" aria-hidden="true" />
              <div className="schedule-day-header">
                <div className="schedule-day-title">
                  <span className="nn-layer-tag">LAYER 0{schedule.indexOf(day) + 1}</span>
                  <h3>{day.day}</h3>
                  <span className={`format-pill ${day.format.toLowerCase() === "online" ? "is-online" : "is-offline"}`}>
                    {day.format}
                  </span>
                </div>
                <div className="nn-layer-meta">
                  <span className="schedule-day-date">{formatLongDate(day.date)}</span>
                  <span className="nn-tensor-pill">
                    {day.sessions.length} {day.sessions.length === 1 ? "NODE" : "NODES"}
                  </span>
                </div>
              </div>

              <div className="nn-nodes-row">
                {day.sessions.map((session, idx) => {
                  const Icon = sessionIcons[session.icon] || Code2;
                  return (
                    <article
                      className="nn-node"
                      key={session.title}
                      style={{ "--node-idx": idx } as CSSProperties}
                    >
                      <div className="session-summary">
                        <div className="nn-node-top">
                          <div className="session-icon"><Icon /></div>
                          <div className="session-meta">
                            <span className="session-step">NODE 0{idx + 1}</span>
                            <b className="session-time">{sessionTime(session)}</b>
                          </div>
                          <CalendarButton session={session} date={day.date} edition={edition}
                            location={day.format === "Online" ? "Online" : location} />
                        </div>
                        <h4>{session.title}</h4>
                      </div>
                      <SessionFlow session={session} />
                    </article>
                  );
                })}
              </div>
            </div>

            <canvas className="nn-synapse-bridge" aria-hidden="true" />
          </div>
        ))}

        <div className="nn-output-node nn-scroll-item glass-panel">
          <span className="nn-layer-tag is-output">OUTPUT</span>
          <Award size={18} />
          <span>
            Results will be announced online on{" "}
            <b>{resultsAnnouncement.toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" })}</b>.
          </span>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState, type CSSProperties } from "react";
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

function NeuralSynapseBridge({ variant = 0 }: { variant?: number }) {
  const gradId = `nn-grad-${variant}`;
  const paths = [
    "M 160 4 C 160 40, 280 38, 280 76",
    "M 160 4 C 180 44, 480 34, 500 76",
    "M 340 4 C 340 42, 220 38, 200 76",
    "M 340 4 C 340 42, 460 38, 480 76",
    "M 500 4 C 500 40, 360 38, 340 76",
    "M 500 4 C 500 40, 640 38, 660 76",
    "M 660 4 C 660 42, 520 38, 500 76",
    "M 840 4 C 840 40, 720 38, 720 76",
    "M 840 4 C 820 44, 520 34, 500 76",
  ];

  const topNodes = [160, 340, 500, 660, 840];
  const bottomNodes = [200, 280, 340, 480, 500, 660, 720];

  return (
    <div className="nn-synapse-bridge" aria-hidden="true">
      <svg viewBox="0 0 1000 80" preserveAspectRatio="none" className="nn-synapse-svg">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00e676" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#00e5ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {paths.map((d, idx) => (
          <g key={idx}>
            <path d={d} className="nn-wire-base" />
            <path
              d={d}
              className="nn-wire-pulse"
              stroke={`url(#${gradId})`}
              style={{ animationDelay: `${(idx * 0.28).toFixed(2)}s` }}
            />
          </g>
        ))}

        {topNodes.map((cx, idx) => (
          <circle key={`t-${idx}`} cx={cx} cy={4} r="3.5" className="nn-joint-dot" />
        ))}
        {bottomNodes.map((cx, idx) => (
          <circle key={`b-${idx}`} cx={cx} cy={76} r="3.5" className="nn-joint-dot is-cyan" />
        ))}
      </svg>
    </div>
  );
}

export default function EventScheduleSection({ schedule, resultsAnnouncement }: EventScheduleSectionProps) {
  const [selectedDay, setSelectedDay] = useState<string>("all");
  const stackRef = useRef<HTMLDivElement>(null);

  const visibleDays = selectedDay === "all"
    ? schedule
    : schedule.filter((day) => day.day === selectedDay);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;

    const targets = Array.from(stack.querySelectorAll<HTMLElement>(".nn-scroll-item"));
    const revealVisible = () => {
      const triggerBottom = window.innerHeight - 30;
      targets.forEach((el) => {
        if (el.getBoundingClientRect().top <= triggerBottom) {
          el.classList.add("in-view");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );

    targets.forEach((el) => observer.observe(el));
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisible);
    };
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
        {visibleDays.map((day, dayIdx) => (
          <div className="nn-layer-block nn-scroll-item" key={`${selectedDay}-${day.day}`}>
            <div className="nn-layer glass-panel">
              <div className="nn-layer-edge" aria-hidden="true" />
              <div className="schedule-day-header">
                <div className="schedule-day-title">
                  <span className="nn-layer-tag">LAYER 0{dayIdx + 1}</span>
                  <h3>{day.day}</h3>
                  <span className={`format-pill ${day.format.toLowerCase() === "online" ? "is-online" : "is-offline"}`}>
                    {day.format}
                  </span>
                </div>
                <div className="nn-layer-meta">
                  <span className="schedule-day-date">{day.date}</span>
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
                      <div className="nn-node-top">
                        <div className="session-icon"><Icon /></div>
                        <div className="session-meta">
                          <span className="session-step">NODE 0{idx + 1}</span>
                          <b className="session-time">{session.time}</b>
                        </div>
                      </div>
                      <h4>{session.title}</h4>
                      <p>{session.description}</p>
                    </article>
                  );
                })}
              </div>
            </div>

            <NeuralSynapseBridge variant={dayIdx} />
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

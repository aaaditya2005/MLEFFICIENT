import { useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BookOpenText, Compass, Cpu, Hand,
  Leaf, Route, ShoppingBag, X,
} from "lucide-react";
import type { ProblemStatement } from "./siteConfig";
import "./challenges.css";

const themes = {
  gesture: [Hand, "#5beeff"],
  career: [Compass, "#c2a1ff"],
  plant: [Leaf, "#85f8a1"],
  research: [BookOpenText, "#ffb66b"],
  shopping: [ShoppingBag, "#ff91c6"],
  traffic: [Route, "#86b6ff"],
  default: [Cpu, "#5beeff"],
} as const;

const number = (index: number) => String(index + 1).padStart(2, "0");
const accent = (item: ProblemStatement) =>
  ({ "--accent": themes[item.theme ?? "default"][1] } as CSSProperties);

export default function ProblemStatementsSection({ statements }: { statements: ProblemStatement[] }) {
  const cards = statements.filter((item) => item.released);
  const count = cards.length;
  const [index, setIndex] = useState(0);
  const active = index < count ? index : 0;
  const current = cards[active];
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) => setIndex((active + step + count) % count);

  return (
    <section className="section reveal problem-statements" id="problem-statements" aria-labelledby="challenges-title">
      <div className="section-heading">
        <span>Hackathon</span>
        <h2 id="challenges-title" className="doom-heading">Problem <em>Statements</em></h2>
      </div>
      {current ? (
        <>
          <div className="challenge-carousel" role="group" aria-roledescription="carousel" aria-label="Hackathon challenges"
            style={accent(current)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              const next = (active + (event.key === "ArrowLeft" ? -1 : 1) + count) % count;
              setIndex(next);
              event.currentTarget.querySelectorAll<HTMLButtonElement>(".challenge-nav div button")[next]?.focus({ preventScroll: true });
            }}
          >
            <div className="challenge-deck"
              onTouchStart={({ touches }) => {
                start.current = { x: touches[0].clientX, y: touches[0].clientY };
              }}
              onTouchEnd={({ changedTouches }) => {
                if (!start.current) return;
                const dx = changedTouches[0].clientX - start.current.x;
                const dy = changedTouches[0].clientY - start.current.y;
                if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
                start.current = null;
              }}
            >
              {cards.map((item, i) => {
                const offset = (i - active + count) % count;
                const position = offset === 0 ? "center" : offset === 1 ? "right" : offset === count - 1 ? "left" : "back";
                const [Icon] = themes[item.theme ?? "default"];
                const [name, subtitle] = item.title.split(" — ", 2);
                return (
                  <button key={i} className="challenge-card" data-position={position} style={accent(item)}
                    tabIndex={i === active ? 0 : -1} aria-hidden={i !== active}
                    onClick={(event) => {
                      if (i !== active) return setIndex(i);
                      event.currentTarget.focus({ preventScroll: true });
                      dialog.current?.showModal();
                      dialog.current?.scrollTo(0, 0);
                    }}
                  >
                    <span className="challenge-id">PS / {number(i)}</span>
                    <span className="challenge-art" aria-hidden="true"><Icon size={70} strokeWidth={1.35} /></span>
                    <strong>{name}</strong>
                    <span className="challenge-subtitle">{subtitle}</span>
                    <span className="challenge-open">View problem <ArrowUpRight size={18} /></span>
                  </button>
                );
              })}
            </div>
            {count > 1 && (
              <div className="challenge-nav">
                <button aria-label="Previous challenge" onClick={() => move(-1)}><ArrowLeft /></button>
                <div>
                  {cards.map((item, i) => (
                    <button key={i} aria-label={item.title} aria-current={i === active} onClick={() => setIndex(i)}>
                      {number(i)}
                    </button>
                  ))}
                </div>
                <button aria-label="Next challenge" onClick={() => move(1)}><ArrowRight /></button>
              </div>
            )}
            <span className="challenge-announcement" aria-live="polite">{active + 1} of {count}. {current.title}</span>
          </div>
          <dialog ref={dialog} className="challenge-brief" style={accent(current)} aria-labelledby="brief-title"
            onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
            <article>
              <header>
                <span className="challenge-id">Problem statement / {number(active)}</span>
                <button aria-label="Close problem statement" onClick={() => dialog.current?.close()}><X /></button>
              </header>
              <h3 id="brief-title">{current.title}</h3>
              <p>{current.description}</p>
              {current.url && (
                <div className="challenge-source">
                  {current.dataset && <h4>Dataset</h4>}
                  <a href={current.url} target="_blank" rel="noreferrer">{current.dataset || "Open problem statement"} <ArrowUpRight size={16} /></a>
                  {current.datasetNote && <p>{current.datasetNote}</p>}
                </div>
              )}
              {!!current.ideas?.length && (
                <>
                  <h4>Scope for innovation</h4>
                  <ul>{current.ideas.map((idea) => <li key={idea}>{idea}</li>)}</ul>
                </>
              )}
            </article>
          </dialog>
        </>
      ) : <p className="upcoming">Problem statements have not been released yet.</p>}
    </section>
  );
}

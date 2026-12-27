import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BrainCircuit, Bot, Cpu, Zap } from "lucide-react";
import type { AboutFeature } from "./siteConfig";
import "./EventLayers.css";

const icons = { brain: BrainCircuit, bot: Bot, cpu: Cpu, zap: Zap };
const colors = ["#4affbe", "#47dfff", "#b49aff", "#ffbd70"];
const tint = (i: number) => ({ "--tone": colors[i % colors.length] } as CSSProperties);

// Circuit traces in the local, square coordinate system of each chip.
const tracks = [
  "M30 -23 H54 L70 -39 H112",
  "M30 -15 H61 L77 -31 H96",
  "M30 -7 H82 L96 -21 H116",
  "M30 1 H105",
  "M30 9 H64 L78 23 H116",
  "M30 17 H56 L82 43 H98",
  "M30 25 H47 L78 56 H112",
];

function Chip({ index, feature, active, onSelect }: {
  index: number; feature: AboutFeature; active: boolean; onSelect: () => void;
}) {
  const Icon = icons[feature.icon];
  const id = "wafer-" + index;
  return (
    <g transform={`translate(222 ${index * 112 + 56})`} style={tint(index)} data-lit={active}>
      <defs>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".48" />
          <stop offset=".48" stopColor="#071629" stopOpacity=".92" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".29" />
        </linearGradient>
        <pattern id={id + "-grid"} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" stroke="currentColor" opacity=".14" fill="none" />
          <circle r="1.4" fill="currentColor" />
        </pattern>
      </defs>
      <g className="wafer-link" fill="none" stroke="currentColor">
        <path d="M191 0H231L247 -16H290L306 0H338" opacity=".38" />
        <path d="M191 0H231L247 -16H290L306 0H338" pathLength="100" className="wafer-signal" strokeWidth="2" />
        <circle cx="338" r="4" fill="currentColor" />
      </g>
      <g className="wafer" onClick={onSelect}>
        <path d="M-195 0v10L0 78l195-79V0L0 68Z" fill="#071524" stroke="currentColor" />
        <path d="M-195 5L0 73 195 5" fill="none" stroke="currentColor" strokeDasharray="2 5" strokeWidth="3" />
        <g transform="matrix(.78 .272 -.78 .272 0 0)" stroke="currentColor">
          <rect x="-125" y="-125" width="250" height="250" rx="7" fill="#071325" />
          <rect x="-125" y="-125" width="250" height="250" rx="7" fill={`url(#${id})`} strokeWidth="3" />
          <rect x="-115" y="-115" width="230" height="230" rx="5" fill={`url(#${id}-grid)`} />
          {[0, 90, 180, 270].map(angle => (
            <g key={angle} transform={`rotate(${angle})`} fill="none">
              {tracks.map((d, i) => <path key={d} d={d} opacity={i % 2 ? .38 : .75} strokeWidth="1.5" />)}
              <path d={tracks[(index + angle / 90) % tracks.length]} pathLength="100" className="wafer-signal" strokeWidth="4" />
              <circle cx="105" cy="1" r="3.5" fill="currentColor" />
              <circle cx="96" cy="-31" r="2.5" fill="currentColor" />
              <path d="M80 -106H106V-80" strokeWidth="4" />
            </g>
          ))}
          <rect x="-39" y="-39" width="78" height="78" rx="7" fill="#091725" strokeWidth="2" />
          <rect x="-33" y="-33" width="66" height="66" rx="5" fill="currentColor" fillOpacity=".22" />
        </g>
        <Icon x="-20" y="-21" width="40" height="40" strokeWidth="1.7" className="wafer-symbol" />
      </g>
    </g>
  );
}

export default function EventLayers({ features }: { features: AboutFeature[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [locked, setLocked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const selected = hover ?? locked ?? step;
  const toggle = (i: number) => setLocked(value => value === i ? null : i);

  useEffect(() => {
    if (locked !== null || hover !== null || features.length < 2) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    let visible = false;
    const sync = () => {
      clearInterval(timer);
      if (visible && !reduced.matches) {
        timer = window.setInterval(() => setStep(i => (i + 1) % features.length), 3200);
      }
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    observer.observe(root.current!);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      clearInterval(timer);
    };
  }, [features.length, locked, hover]);

  const height = features.length * 112;
  return (
    <div className="event-layers" ref={root} style={tint(selected)}>
      <svg className="layer-machine" viewBox={`0 0 560 ${height}`} preserveAspectRatio="none" aria-hidden="true">
        {[-146, -90, 0, 90, 146].map(x => (
          <g key={x} transform={`translate(${222 + x} 0)`} stroke="currentColor">
            <path d={`M0 56 V${height - 56}`} strokeDasharray="2 5" opacity=".46" />
            <path d={`M0 56 V${height - 56}`} className="layer-beam" strokeWidth="2" style={{ animationDelay: x * .01 + "s" }} />
          </g>
        ))}
        {features.map((feature, i) => (
          <Chip key={i} index={i} feature={feature} active={selected === i} onSelect={() => toggle(i)} />
        )).reverse()}
      </svg>
      <div className="layer-stages">
        {features.map((feature, i) => (
          <button key={i} type="button" style={tint(i)} data-lit={selected === i}
            aria-pressed={locked === i} onClick={() => toggle(i)}
            onPointerEnter={e => { if (e.pointerType === "mouse") setHover(i); }}
            onPointerLeave={() => setHover(null)}
            onFocus={e => { if (e.target.matches(":focus-visible")) setHover(i); }}
            onBlur={() => setHover(null)}>
            <span className="stage-index">{String(i + 1).padStart(2, "0")}</span>
            <span><strong>{feature.title}</strong><span>{feature.description}</span></span>
          </button>
        ))}
      </div>
    </div>
  );
}

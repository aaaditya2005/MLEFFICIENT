import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown, Calendar, Clock3, FileText, Sparkles } from "lucide-react";
import Countdown from "./Countdown";
import Lanyard from "./Lanyard";

type HeroSectionProps = {
  edition: string;
  eventDateLabel: string;
  eventStart: Date;
  registrationStatusMessage: string;
  onRegister: () => void;
  onViewTimeline: () => void;
};

const techStack = [
  { name: "Python", src: "/assets/Python.png" },
  { name: "NumPy", src: "/assets/NumPy.png" },
  { name: "Pandas", src: "/assets/Pandas.png" },
  { name: "PyTorch", src: "/assets/PyTorch.png" },
  { name: "TensorFlow", src: "/assets/TensorFlow.png" },
  { name: "Keras", src: "/assets/Keras.png" },
  { name: "GitHub", src: "/assets/GitHub.png" },
];

const floatingSilhouettes = [
  { name: "Python", src: "/assets/Python.png", cls: "float-sil-1" },
  { name: "PyTorch", src: "/assets/PyTorch.png", cls: "float-sil-2" },
  { name: "NumPy", src: "/assets/NumPy.png", cls: "float-sil-3" },
  { name: "TensorFlow", src: "/assets/TensorFlow.png", cls: "float-sil-4" },
  { name: "Keras", src: "/assets/Keras.png", cls: "float-sil-5" },
  { name: "Pandas", src: "/assets/Pandas.png", cls: "float-sil-6" },
];

export default function HeroSection({
  edition,
  eventDateLabel,
  eventStart,
  registrationStatusMessage,
  onRegister,
  onViewTimeline,
}: HeroSectionProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 980 : true,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 981px)");
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  const resetParallax = () => setParallax({ x: 0, y: 0 });

  const heroVars = {
    "--px": parallax.x.toFixed(3),
    "--py": parallax.y.toFixed(3),
  } as CSSProperties;

  return (
    <section
      className="hero section"
      id="home"
      style={heroVars}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetParallax}
    >
      {/* Parallax Doomsday Backdrop */}
      <div className="hero-parallax-bg" aria-hidden="true">
        <img
          src="/assets/bgimg.webp"
          alt=""
          className="hero-parallax-img"
        />
        <div className="hero-smoke" />
        <div className="hero-parallax-vignette" />
        <div className="hero-scanlines" />
        {floatingSilhouettes.map((item) => (
          <img
            key={item.name}
            src={item.src}
            alt=""
            className={`floating-tech-sil ${item.cls}`}
          />
        ))}
      </div>

      {/* Full-Hero Interactive Lanyard Layer */}
      <div className="hero-lanyard-layer">
        <Lanyard
          frontImage="/assets/c42d45c7d311c3c637e3df81808fb5cb.webp"
          backImage="/assets/rnd-cell-card-front.png"
          imageFit="contain"
          cardColor="#050b14"
          strapColor="#07181c"
          finish="holographic"
          orientation="portrait"
          anchor={isDesktop ? "right" : "center"}
          size={isDesktop ? 0.64 : 0.72}
          strapLength={isDesktop ? 0.28 : 0.22}
          breeze={0.55}
          interactive
          flipHint
        />
      </div>

      <div className="hero-grid">
        <div className="hero-content reveal visible">
          <div className="eyebrow">
            <Sparkles size={14} />
            <span>R&amp;D Cell · CCA · NIT Durgapur</span>
          </div>

          <h1 className="doom-title doom-wordmark-heading" aria-label={`ML Efficient ${edition}`}>
            <img
              src="/assets/mleficient-wordmark.webp"
              alt="MLEFICIENT"
              className="doom-wordmark-img"
              fetchPriority="high"
            />
            {edition === "4.0" ? (
              <img
                src="/assets/mleficient-4-0.webp"
                alt="4.0"
                className="doom-edition-img"
              />
            ) : (
              <span className="doom-version">{edition}</span>
            )}
          </h1>

          <p className="tagline-minimal">
            <span className="tagline-date"><Calendar size={14} /> {eventDateLabel}</span>
            <span className="tagline-dot">·</span>
            <span>Day 0 Online, Days 1–2 Offline</span>
          </p>

          <div className="countdown-minimal glass-panel">
            <Countdown target={eventStart} />
          </div>

          {registrationStatusMessage && (
            <p className="close-note">
              <Clock3 size={15} />
              <span>{registrationStatusMessage}</span>
            </p>
          )}

          <div className="hero-actions">
            <button className="primary" onClick={onRegister}>Register Now</button>
            <button className="timeline-link glass-btn" onClick={onViewTimeline}>
              <ArrowDown size={18} />
              <span>View Timeline</span>
            </button>
            <a className="glass-btn" href="/mlef3.0-brochure.pdf" target="_blank" rel="noopener noreferrer"
              aria-label="View Brochure (ML Efficient 3.0 PDF, opens in a new tab)">
              <FileText size={18} aria-hidden="true" />
              <span>View Brochure</span>
            </a>
          </div>
        </div>
      </div>

      {/* Tech Stack Infinite Scroller */}
      <div className="tech-marquee-section" aria-label="Tech stack you will learn">
        <span className="tech-marquee-label">TECH STACK YOU&apos;LL MASTER</span>
        <div className="tech-marquee-viewport">
          <div className="tech-marquee-track">
            {[...techStack, ...techStack].map((tech, idx) => (
              <div className="tech-pill glass-panel" key={`${tech.name}-${idx}`}>
                <img src={tech.src} alt={tech.name} />
                <span>{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

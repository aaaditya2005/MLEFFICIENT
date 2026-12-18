import { useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowDown, Calendar, Clock3, ShieldAlert, Users } from "lucide-react";
import Countdown from "./Countdown";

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
          src="/assets/bgimg.jpg"
          alt=""
          className="hero-parallax-img"
        />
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

      <div className="hero-grid">
        <div className="hero-content reveal visible">
          <div className="eyebrow">
            <ShieldAlert size={14} />
            <span>R&amp;D Cell · CCA · NIT Durgapur</span>
          </div>

          <h1 className="doom-title doom-wordmark-heading" aria-label={`ML Efficient ${edition}`}>
            <img
              src="/assets/mleficient-wordmark.png"
              alt="MLEFICIENT"
              className="doom-wordmark-img"
            />
            {edition === "4.0" ? (
              <img
                src="/assets/mleficient-4-0.png"
                alt="4.0"
                className="doom-edition-img"
              />
            ) : (
              <span className="doom-version">{edition}</span>
            )}
          </h1>

          <p className="tagline-minimal">
            AI/ML Workshop &amp; Hackathon
            <span className="tagline-dot">•</span>
            <span className="tagline-date"><Calendar size={14} /> {eventDateLabel}</span>
            <span className="tagline-dot">•</span>
            <span>Day 0 Online · Days 1–2 Offline</span>
          </p>

          <div className="countdown-wrap glass-panel">
            <div className="countdown-head">
              <span className="countdown-label">DOOMSDAY PROTOCOL // T-MINUS</span>
              <span className="live-badge"><i /> LIVE</span>
            </div>
            <Countdown target={eventStart} />
          </div>

          <p className="close-note">
            <Clock3 size={15} />
            <span>{registrationStatusMessage}</span>
          </p>

          <div className="hero-actions">
            <button className="primary" onClick={onRegister}>Register Now</button>
            <button className="timeline-link glass-btn" onClick={onViewTimeline}>
              <ArrowDown size={18} />
              <span>View Timeline</span>
            </button>
          </div>
        </div>

        <div className="hero-visual reveal visible">
          <div className="hero-art-frame glass-panel">
            <div className="hud-corner hud-tl" aria-hidden="true" />
            <div className="hud-corner hud-tr" aria-hidden="true" />
            <div className="hud-corner hud-bl" aria-hidden="true" />
            <div className="hud-corner hud-br" aria-hidden="true" />
            <img
              src="/assets/c42d45c7d311c3c637e3df81808fb5cb.jpg"
              alt="AI neural circuit silhouette"
              className="hero-art-img"
            />
            <div className="hero-art-overlay" />
            <div className="hero-hud-badge">
              <Users size={15} />
              <span>250+ Innovators • 2-Day AI/ML Sprint</span>
            </div>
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

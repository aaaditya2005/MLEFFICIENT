import { ArrowDown, Clock3, Sparkles } from "lucide-react";
import Countdown from "./Countdown";

type HeroSectionProps = {
  edition: string;
  eventDateLabel: string;
  eventStart: Date;
  registrationStatusMessage: string;
  onRegister: () => void;
  onViewTimeline: () => void;
};

export default function HeroSection({
  edition,
  eventDateLabel,
  eventStart,
  registrationStatusMessage,
  onRegister,
  onViewTimeline,
}: HeroSectionProps) {
  return (
    <section className="hero section" id="home">
      <div className="hero-content reveal visible">
        <div className="eyebrow"><Sparkles size={16} /> R&amp;D Cell: Realise. Research. Rediscover.</div>
        <h1>ML <span className="white">Efficient</span> <span className="gradient-text">{edition}</span></h1>
        <p className="tagline">A practical AI/ML workshop and hackathon hosted by the R&amp;D Cell, CCA - NIT Durgapur.</p>
        <p className="event-date">{eventDateLabel} <b>|</b> Online on Day 0, offline on Days 1-2</p>
        <span className="countdown-label">EVENT STARTS IN</span>
        <Countdown target={eventStart} />
        <p className="close-note"><Clock3 size={16} /> {registrationStatusMessage}</p>
        <div className="hero-actions">
          <button className="primary" onClick={onRegister}>Register Now</button>
          <button className="timeline-link" onClick={onViewTimeline}><ArrowDown size={18} /> View Timeline</button>
        </div>
      </div>
    </section>
  );
}

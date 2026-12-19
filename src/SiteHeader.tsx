import { Menu, X } from "lucide-react";
import BackgroundMusic from "./BackgroundMusic";

type SiteHeaderProps = {
  edition: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onNavigate: (sectionId: string) => void;
};

export default function SiteHeader({ edition, menuOpen, onToggleMenu, onNavigate }: SiteHeaderProps) {
  return (
    <nav className="navbar">
      <div className="navbar-brand-group">
        <button className="brand" onClick={() => onNavigate("home")} aria-label="Go to home">
          <img className="brand-lockup" src="/assets/navbar-logo-new.png" alt="CCA and R&D Cell NIT Durgapur" />
          <span className="brand-name">ML <span className="brand-efficient">Efficient</span> <span className="brand-version">{edition}</span></span>
        </button>
        <BackgroundMusic />
      </div>
      <button className="menu-button" onClick={onToggleMenu} aria-label="Toggle menu">
        {menuOpen ? <X /> : <Menu />}
      </button>
      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        <button onClick={() => onNavigate("about")}>About</button>
        <button onClick={() => onNavigate("past-events")}>Past Events</button>
        <button onClick={() => onNavigate("timeline")}>Timeline</button>
        <button onClick={() => onNavigate("register")}>Register</button>
      </div>
    </nav>
  );
}

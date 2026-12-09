import { Instagram, MapPin } from "lucide-react";

type SiteFooterProps = {
  edition: string;
  location: string;
  onNavigate: (sectionId: string) => void;
};

export default function SiteFooter({ edition, location, onNavigate }: SiteFooterProps) {
  return (
    <footer>
      <div className="footer-grid">
        <div><h3>ML Efficient {edition}</h3><p>A student-focused AI/ML workshop and hackathon by R&amp;D Cell, CCA - NIT Durgapur.</p></div>
        <div>
          <h3>Quick Links</h3>
          <button onClick={() => onNavigate("about")}>About</button>
          <button onClick={() => onNavigate("past-events")}>Past Events</button>
          <button onClick={() => onNavigate("timeline")}>Timeline</button>
          <button onClick={() => onNavigate("register")}>Register</button>
        </div>
        <div><h3>Location</h3><p><MapPin /> {location}</p></div>
      </div>
      <div className="social">
        <h3>Stay Updated with R&amp;D Cell and CCA</h3>
        <p>Follow us on Instagram for the latest research happenings, Sci-Fi videos, and updates on R&amp;D events.</p>
        <div className="social-links">
          <a href="https://www.instagram.com/rnd_cca.nitd" target="_blank" rel="noreferrer"><Instagram /> Follow @rnd_cca.nitd</a>
          <a href="https://www.instagram.com/cca.nitd?utm_source=ig_web_button_share_sheet&amp;igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noreferrer"><Instagram /> Follow @cca.nitd</a>
        </div>
        <div className="cca-social-links" aria-label="CCA social media links">
          <a href="https://www.facebook.com/ccanitd.in/" target="_blank" rel="noreferrer" aria-label="CCA on Facebook"><img src="/assets/cca-facebook.png" alt="" /></a>
          <a href="https://www.linkedin.com/company/center-for-cognitive-activities-nit-durgapur/" target="_blank" rel="noreferrer" aria-label="CCA on LinkedIn"><img src="/assets/cca-linkedin.png" alt="" /></a>
          <a href="https://www.youtube.com/@ccanitdgp" target="_blank" rel="noreferrer" aria-label="CCA on YouTube"><img src="/assets/cca-youtube.png" alt="" /></a>
        </div>
      </div>
      <div className="copyright">Made with <span>♥</span> for ML Efficient {edition}</div>
    </footer>
  );
}

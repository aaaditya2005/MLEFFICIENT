import { BrainCircuit, Users } from "lucide-react";
import type { SiteConfig } from "./siteConfig";

type PastEventsSectionProps = {
  config: SiteConfig;
};

export default function PastEventsSection({ config }: PastEventsSectionProps) {
  return (
    <section className="section reveal past-section" id="past-events">
      <div className="section-heading">
        <span>Previous Editions</span>
        <h2>Past <em>Events</em></h2>
        <p>A look back at previous ML Efficient editions at NIT Durgapur.</p>
      </div>
      <div className="past-grid">
        {config.pastEvents.map((event) => (
          <article className="past-card" key={event.name}>
            <div className="poster">
              <img src={event.image} alt={`${event.name} event poster`} />
              <div className="poster-shade" />
            </div>
            <div className="past-card-body">
              <h3><BrainCircuit size={19} /> {event.name}</h3>
              <p>{event.description}</p>
              <div className="tags">{event.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <div className="participant-count"><Users size={18} /> {event.registrations} Registrations</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

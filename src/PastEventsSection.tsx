import { BrainCircuit, Users } from "lucide-react";
import DriftWall from "./DriftWall";
import ElectricBorder from "./ElectricBorder";
import type { SiteConfig } from "./siteConfig";

type PastEventsSectionProps = {
  config: SiteConfig;
};

const galleryItems = [
  { image: "/assets/gal1.webp", title: "ML Efficient Moments 1" },
  { image: "/assets/gal2.webp", title: "ML Efficient Moments 2" },
  { image: "/assets/gal3.webp", title: "ML Efficient Moments 3" },
  { image: "/assets/gal4.webp", title: "ML Efficient Moments 4" },

  { image: "/assets/gal7.webp", title: "ML Efficient Moments 7" },
  { image: "/assets/gal8.webp", title: "ML Efficient Moments 8" },
  { image: "/assets/gal5.webp", title: "ML Efficient Moments 5" },
];

export default function PastEventsSection({ config }: PastEventsSectionProps) {
  return (
    <section className="section reveal past-section" id="past-events">
      <div className="section-heading">
        <span>Previous Editions</span>
        <h2 className="doom-heading">Past <em>Events</em></h2>
        <p>Previous ML Efficient editions at NIT Durgapur.</p>
      </div>
      <div className="past-grid">
        {config.pastEvents.map((event) => (
          <ElectricBorder
            key={event.name}
            color="#00e676"
            glowColor="#00e676"
            borderRadius={18}
            thickness={1.4}
            speed={1.05}
            chaos={0.58}
            glow={0.82}
            intensity={0.9}
            className="past-card-electric"
          >
            <article className="past-card">
              <div className="poster">
                <img
                  src={event.image}
                  alt={`${event.name} event poster`}
                  loading="lazy"
                  decoding="async"
                />
                <div className="poster-shade" />
              </div>
              <div className="past-card-body">
                <h3><BrainCircuit size={19} /> {event.name}</h3>
                <p>{event.description}</p>
                <div className="tags">{event.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                <div className="participant-count"><Users size={18} /> {event.registrations} Registrations</div>
              </div>
            </article>
          </ElectricBorder>
        ))}
      </div>

      <div className="past-gallery-wrap glass-panel">
        <div className="past-gallery-head">
          <span>Gallery</span>
          <h3>Moments from Past Editions</h3>
        </div>
        <div className="past-gallery-wall" style={{ height: 600 }}>
          <DriftWall
            items={galleryItems}
            columns={5}
            tileWidth={200}
            tileHeight={132}
            gap={18}
            tilt={16}
            turn={-14}
            perspective={1200}
            depth={120}
            speed={42}
            direction="up"
            variance={0.45}
            parallax={0.6}
            lift={64}
            fade={0.6}
            dim={0.55}
            overlayColor="#0b0b0c"
            radius={14}
            roll={0}
            pauseOnHover={false}
            grayscale={false}
          />
        </div>
      </div>
    </section>
  );
}

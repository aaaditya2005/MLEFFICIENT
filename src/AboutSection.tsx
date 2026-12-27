import EventLayers from "./EventLayers";
import ScrollVelocity from "./ScrollVelocity";
import TextLoop from "./TextLoop";
import type { SiteConfig } from "./siteConfig";

type AboutSectionProps = {
  config: SiteConfig;
};

export default function AboutSection({ config }: AboutSectionProps) {
  return (
    <>
      <section className="section reveal" id="about">
        <div className="about-marquee-loop">
          <TextLoop
            text="ML EFFICIENT 4.0  ✦  PYTHON  ✦  MACHINE LEARNING  ✦  DEEP LEARNING  ✦  RAG  ✦  AGENTIC AI  ✦  HACKATHON"
            shape="wave"
            curviness={24}
            speed={75}
            fontSize={40}
            fontWeight={800}
            letterSpacing={2.5}
            color="#03100c"
            ribbon
            ribbonColor="#00e676"
            ribbonWidth={74}
            edgeFade={0.45}
            pauseOnHover
            draggable
          />
        </div>
        <div className="about-overview">
          <div className="section-heading about-heading">
            <span>About the Event</span>
            <h2>{config.aboutTitle.endsWith(config.edition) ? (
              <>{config.aboutTitle.slice(0, -config.edition.length)}<em>{config.edition}</em></>
            ) : config.aboutTitle}</h2>
            <p>{config.aboutDescription}</p>
          </div>
          <EventLayers features={config.aboutFeatures} />
        </div>
      </section>

      <section className="topics-section section reveal">
        <div className="topics-shell glass-panel">
          <h3>Topics Covered</h3>
          <ScrollVelocity
            texts={[
              config.topics.join("  ·  "),
              [...config.topics].reverse().join("  ·  "),
            ]}
            velocity={55}
            separator="·"
            gap={24}
            fadeEdges
            pauseOnHover
            outlineAlternate
            skewWithVelocity={3}
            draggable
            scrollerClassName="scroller topics-velocity-scroller"
            className="topics-velocity-item"
          />
        </div>
      </section>
    </>
  );
}

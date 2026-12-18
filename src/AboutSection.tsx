import { BrainCircuit, Bot, Cpu, Zap } from "lucide-react";
import ScrollVelocity from "./ScrollVelocity";
import type { SiteConfig } from "./siteConfig";

const featureIcons = {
  brain: BrainCircuit,
  bot: Bot,
  cpu: Cpu,
  zap: Zap,
};

type AboutSectionProps = {
  config: SiteConfig;
};

export default function AboutSection({ config }: AboutSectionProps) {
  return (
    <>
      <section className="section reveal" id="about">
        <div className="about-overview glass-panel">
          <div className="about-visual-wrap">
            <img
              src="/assets/86c75ea96635cdf169328e412a0cf9b7.jpg"
              alt="Artificial intelligence neural thinking illustration"
              className="about-visual-img"
            />
          </div>
          <div className="section-heading about-heading">
            <span>About the Event</span>
            <h2 className="doom-heading">{config.aboutTitle}</h2>
            <p>{config.aboutDescription}</p>
            <div className="organizer">
              <i /> Organized by <b>R&amp;D Cell, CCA - NIT Durgapur</b>
            </div>
          </div>
        </div>

        <div className="feature-grid">
          {config.aboutFeatures.map((feature) => {
            const Icon = featureIcons[feature.icon];
            return (
              <article className="feature-card glass-panel" key={feature.title}>
                <div className="feature-icon-box">
                  <Icon />
                </div>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            );
          })}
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

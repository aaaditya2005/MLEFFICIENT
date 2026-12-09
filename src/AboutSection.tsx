import { BrainCircuit, Bot, Cpu, Zap } from "lucide-react";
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
        <div className="section-heading">
          <span>About the Event</span>
          <h2>{config.aboutTitle}</h2>
          <p>{config.aboutDescription}</p>
        </div>
        <div className="feature-grid">
          {config.aboutFeatures.map((feature) => {
            const Icon = featureIcons[feature.icon];
            return (
              <article className="feature-card" key={feature.title}>
                <Icon />
                <div><h3>{feature.title}</h3><p>{feature.description}</p></div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="topics-section section reveal">
        <h3>Topics Covered:</h3>
        <div className="topics">{config.topics.map((topic) => <span key={topic}>{topic}</span>)}</div>
        <div className="organizer"><i /> Organized by <b>R&amp;D Cell, CCA - NIT Durgapur</b></div>
      </section>
    </>
  );
}

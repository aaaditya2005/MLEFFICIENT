import { useEffect, useState } from "react";
import { BrainCircuit, Bot, Cpu, Zap } from "lucide-react";
import ScrollVelocity from "./ScrollVelocity";
import TechText from "./TechText";
import TextLoop from "./TextLoop";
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
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 980 : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 980px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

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
            <h2 className="sr-only-heading">{config.aboutTitle}</h2>
            <div className="about-tech-heading" aria-hidden="true">
              <TechText
                text={config.aboutTitle}
                fontFamily='"Space Grotesk", "Plus Jakarta Sans", sans-serif'
                fontWeight={700}
                fontSize={isMobile ? 28 : 42}
                letterSpacing={-0.025}
                color="#f4f8ff"
                accentColor="#00e676"
                align={isMobile ? "center" : "left"}
                reach={160}
                reveal="letter"
                selection
                labels
                draggable
                sweep
                intro="sweep"
              />
            </div>
            <p>{config.aboutDescription}</p>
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

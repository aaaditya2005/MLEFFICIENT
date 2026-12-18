import { useEffect, useRef, useState, type PointerEvent } from "react";
import AboutSection from "./AboutSection";
import EventScheduleSection from "./EventScheduleSection";
import HeroSection from "./HeroSection";
import ParticleRays from "./ParticleRays";
import PastEventsSection from "./PastEventsSection";
import ProblemStatementsSection from "./ProblemStatementsSection";
import RegistrationSection from "./RegistrationSection";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import {
  dateAtOffset,
  defaultSchedule,
  formatLongDate,
  loadConfig,
  mergeConfig,
  type RegistrationStatus,
} from "./siteConfig";

export default function HomePage() {
  const siteRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [config, setConfig] = useState(loadConfig);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let rafId = 0;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const updateScrollVars = () => {
      rafId = 0;
      const el = siteRef.current;
      if (!el) return;
      const scrollY = window.scrollY;
      const heroFade = Math.min(1, scrollY / Math.max(1, window.innerHeight * 0.85));
      const raysOpacity = 0.85 - heroFade * 0.63;
      el.style.setProperty("--scroll-y", `${scrollY}px`);
      el.style.setProperty("--scroll-progress", `${Math.min(1, scrollY / maxScroll)}`);
      el.style.setProperty("--rays-opacity", raysOpacity.toFixed(3));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollVars);
    };

    const onResize = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      updateScrollVars();
    };

    updateScrollVars();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      ".glass-panel, .past-card, .problem-item, .registration-card"
    );
    if (!target) return;
    const rect = target.getBoundingClientRect();
    target.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    target.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    fetch("/api/config")
      .then((response) => response.ok ? response.json() : {})
      .then((savedConfig) => setConfig(mergeConfig(savedConfig)))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const revealElements = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const revealInView = () => {
      const triggerBottom = window.innerHeight + 120;
      revealElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top <= triggerBottom) {
          element.classList.add("visible");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "120px 0px 120px 0px" },
    );

    revealElements.forEach((element) => observer.observe(element));
    revealInView();
    window.addEventListener("scroll", revealInView, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealInView);
    };
  }, []);

  const registrationStart = new Date(config.registrationStart);
  const registrationEnd = new Date(config.registrationEnd);
  const resultsAnnouncement = new Date(config.resultsAnnouncement);
  const dayZeroDate = dateAtOffset(config.firstDayDate, -1);
  const firstDayDate = new Date(`${config.firstDayDate}T00:00:00`);
  const secondDayDate = new Date(`${config.secondDayDate}T00:00:00`);
  const eventStart = new Date(dayZeroDate);
  eventStart.setHours(19, 0, 0, 0);

  const schedule = defaultSchedule.map((day) => ({
    ...day,
    date: formatLongDate(day.offset === -1 ? dayZeroDate : day.offset === 0 ? firstDayDate : secondDayDate),
  }));
  const eventDateLabel = `${dayZeroDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} - ${secondDayDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`;

  const hasRegistrationLink = /^https?:\/\//.test(config.googleFormUrl);
  const registrationStatus: RegistrationStatus = !hasRegistrationLink
    ? "soon"
    : config.registrationMode === "open"
      ? "open"
      : config.registrationMode === "closed"
        ? "closed"
        : now < registrationStart.getTime()
          ? "upcoming"
          : now <= registrationEnd.getTime()
            ? "open"
            : "closed";
  const registrationStatusMessage = getRegistrationStatusMessage(
    registrationStatus,
    config.registrationMode,
    registrationStart,
    registrationEnd,
  );

  const register = () => {
    if (registrationStatus === "open") window.open(config.googleFormUrl, "_blank", "noopener,noreferrer");
    else document.getElementById("register")?.scrollIntoView({ behavior: "smooth" });
  };

  const navigateTo = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="site" ref={siteRef} onPointerMove={handlePointerMove}>
      <div className="scroll-progress-bar" aria-hidden="true" />
      <div className="particle-rays-layer" aria-hidden="true">
        <ParticleRays
          color="#00e676"
          particleColor="#69f0ae"
          intensity={0.78}
          particleCount={7500}
          spread={1.2}
          length={1.15}
          originX={0.5}
          rayCount={12}
          speed={0.9}
        />
      </div>
      <SiteHeader
        edition={config.edition}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((isOpen) => !isOpen)}
        onNavigate={navigateTo}
      />
      <main>
        <HeroSection
          edition={config.edition}
          eventDateLabel={eventDateLabel}
          eventStart={eventStart}
          registrationStatusMessage={registrationStatusMessage}
          onRegister={register}
          onViewTimeline={() => navigateTo("timeline")}
        />
        <AboutSection config={config} />
        <PastEventsSection config={config} />
        <EventScheduleSection schedule={schedule} resultsAnnouncement={resultsAnnouncement} />
        <ProblemStatementsSection statements={config.problemStatements} />
        <RegistrationSection
          edition={config.edition}
          status={registrationStatus}
          statusMessage={registrationStatusMessage}
          firstDayDate={firstDayDate}
          location={config.location}
          onRegister={register}
        />
      </main>
      <SiteFooter edition={config.edition} location={config.location} onNavigate={navigateTo} />
    </div>
  );
}

function getRegistrationStatusMessage(
  status: RegistrationStatus,
  mode: "automatic" | "open" | "closed",
  start: Date,
  end: Date,
) {
  if (status === "soon") return "Registration will start soon. Stay tuned.";
  if (status === "upcoming") {
    return `Registration opens on ${start.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}.`;
  }
  if (status === "closed") {
    return mode === "closed"
      ? "Registration has been closed by the event team."
      : `Registration closed on ${end.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}.`;
  }
  return mode === "open"
    ? "Registration is open."
    : `Registration closes on ${end.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}.`;
}

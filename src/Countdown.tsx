import { useEffect, useState } from "react";
import Counter from "./Counter";

type CountdownProps = {
  target: Date;
};

export default function Countdown({ target }: CountdownProps) {
  const [remaining, setRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const difference = Math.max(0, target.getTime() - Date.now());
      setRemaining({
        days: Math.floor(difference / 86400000),
        hours: Math.floor(difference / 3600000) % 24,
        minutes: Math.floor(difference / 60000) % 60,
        seconds: Math.floor(difference / 1000) % 60,
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  return (
    <div className="countdown" aria-label="Event countdown">
      {Object.entries(remaining).map(([label, value]) => (
        <div className="time-box" key={label}>
          <Counter
            value={value}
            minDigits={2}
            fontSize="clamp(26px, 3.2vw, 36px)"
            fontWeight={700}
            textColor={label === "seconds" ? "var(--cyan)" : "#f4f8ff"}
            direction="down"
            duration={0.65}
            bounce={0.22}
            fade={0.22}
            className={`countdown-counter ${label === "seconds" ? "is-seconds" : ""}`}
          />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

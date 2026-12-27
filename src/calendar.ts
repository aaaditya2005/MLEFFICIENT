import type { ScheduleSession } from "./siteConfig";

export type SessionEvent = {
  session: ScheduleSession;
  date: Date;
  location: string;
  edition: string;
};

export function sessionTime(session: ScheduleSession) {
  return [session.start, session.end].map(value => {
    const [hour, minutes] = value.split(":");
    return `${+hour % 12 || 12}:${minutes} ${+hour < 12 ? "AM" : "PM"}`;
  }).join(" – ");
}

const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
const escapeText = (text: string) => text.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");

// iCalendar content lines are limited to 75 octets, including continuation whitespace.
function fold(line: string) {
  const encoder = new TextEncoder();
  let size = 0;
  let result = "";
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 75) {
      result += "\r\n ";
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
}

export function calendarLinks({ session, date, location, edition }: SessionEvent) {
  // The configured date is a calendar day in Durgapur, independent of the visitor's timezone.
  const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, "0")).join("-");
  const instant = (time: string) => stamp(new Date(day + "T" + time + ":00+05:30"));
  const start = instant(session.start);
  const end = instant(session.end);
  const title = `ML Efficient ${edition} — ${session.title}`;
  const query = new URLSearchParams({
    action: "TEMPLATE", text: title, dates: start + "/" + end, ctz: "Asia/Kolkata",
    location, details: session.description,
  });
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CCA NIT Durgapur//ML Efficient//EN",
    "BEGIN:VEVENT", `UID:mleff-${edition}-${session.icon}-${start}@ml-efficient.local`,
    "DTSTAMP:" + stamp(new Date()), "DTSTART:" + start, "DTEND:" + end,
    "SUMMARY:" + escapeText(title), "LOCATION:" + escapeText(location),
    "DESCRIPTION:" + escapeText(session.description), "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
  return {
    google: "https://calendar.google.com/calendar/render?" + query,
    download: "data:text/calendar;charset=utf-8," + encodeURIComponent(ics),
    filename: `ml-efficient-${day}-${session.icon}.ics`,
  };
}

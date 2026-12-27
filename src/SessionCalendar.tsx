import { useRef } from "react";
import { CalendarPlus, Download, ExternalLink, X } from "lucide-react";
import { calendarLinks, sessionTime, type SessionEvent } from "./calendar";
import { formatLongDate } from "./siteConfig";

export function CalendarButton(event: SessionEvent) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { session, date, location } = event;
  const links = calendarLinks(event);
  return (
    <>
      <button type="button" className="session-calendar" title="Add to calendar"
        aria-label={`Add ${session.title} to calendar`} aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}>
        <CalendarPlus size={19} />
      </button>
      <dialog ref={dialog} className="calendar-options" aria-label="Add to calendar"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <header>Add to calendar
            <button type="button" aria-label="Close calendar options" onClick={() => dialog.current?.close()}><X size={20} /></button>
          </header>
          <h3>{session.title}</h3>
          <p>{formatLongDate(date)}<br />{sessionTime(session)} IST<br />{location}</p>
          <a href={links.google} target="_blank" rel="noopener noreferrer">Google Calendar <ExternalLink size={17} /></a>
          <a href={links.download} download={links.filename}>Apple Calendar / Outlook (.ics) <Download size={17} /></a>
        </div>
      </dialog>
    </>
  );
}

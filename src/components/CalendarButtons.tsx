// Ofrece enlaces para guardar el evento en Google Calendar y otros calendarios.
import { googleCalUrl, icsHref } from "@/lib/event";

export function CalendarButtons({ compact = false }: { compact?: boolean }) {
  const btn = compact
    ? "min-h-12 flex-1 rounded-full border-2 border-[var(--grass)] px-3 py-2 text-center text-sm font-bold"
    : "min-h-12 rounded-full border-2 border-[var(--chalk)] px-5 py-3 text-center font-bold";

  return (
    <div className={compact ? "flex gap-2" : "flex flex-wrap gap-3"}>
      <a href={googleCalUrl} target="_blank" rel="noreferrer" className={btn}>Google Calendar</a>
      <a href={icsHref} download="fiesta-eddie.ics" className={btn}>Apple u Outlook</a>
    </div>
  );
}

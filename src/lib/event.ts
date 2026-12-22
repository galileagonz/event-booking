// Centraliza los datos del evento y genera enlaces de calendario y mapas.
export const EVENT = {
  host: "Familia de Eddie",
  title: "Fiesta familiar",
  venue: "Salón Ecatepec",
  address: "Ecatepec, Estado de México",
  startUTC: "20270207T010000Z", //fecha y hora en UTC
  endUTC: "20270207T050000Z", 
  deadline: "2027-01-30T23:59:59-06:00",
};

// 19 mesas de 12 lugares. Las mesas 12 y 14 no se pueden elegir (Solo es para mostrar cómo se bloquean mesas).
export const TABLES = { count: 19, seats: 12, blocked: [12, 14] };

export const mapsLink =
  "https://www.google.com/maps/search/salon+ecatepec/@19.5146183,-99.051833,14z?entry=s&sa=X&ved=1t%3A199789";
export const mapsEmbed =
  "https://www.google.com/maps?q=19.5146183,-99.051833&z=14&output=embed";

export const googleCalUrl =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(EVENT.title + " - " + EVENT.host)}` +
  `&dates=${EVENT.startUTC}/${EVENT.endUTC}` +
  `&location=${encodeURIComponent(`${EVENT.venue}, ${EVENT.address}`)}`;

const ics = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//event-booking//ES",
  "BEGIN:VEVENT",
  "UID:fiesta-eddie-2027@event-booking",
  `DTSTAMP:${EVENT.startUTC}`,
  `DTSTART:${EVENT.startUTC}`,
  `DTEND:${EVENT.endUTC}`,
  `SUMMARY:${EVENT.title} - ${EVENT.host}`,
  `LOCATION:${EVENT.venue}\\, ${EVENT.address.replace(/,/g, "\\,")}`,
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

// Apple Calendar y Outlook abren este archivo .ics
export const icsHref = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);

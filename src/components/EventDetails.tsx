"use client";

// Muestra los detalles del evento y el mapa de ubicación.
import { useState } from "react";
import { CalendarButtons } from "@/components/CalendarButtons";
import { EVENT, mapsEmbed, mapsLink } from "@/lib/event";

export default function EventDetails() {
  const [mapOpen, setMapOpen] = useState(false);

  return (
    <section className="rounded-[2rem] bg-[var(--chalk)] p-5 text-[var(--ink)]">
      <div className="grid grid-cols-2 gap-x-3 gap-y-5">
        <div>
          <p className="detail-label">Cuándo</p>
          <p className="mt-1 font-bold text-[var(--grass-dark)]">sábado 6 de febrero</p>
          <p className="text-sm">19:00 hr</p>
        </div>
        <div>
          <p className="detail-label">Dónde</p>
          <p className="mt-1 font-bold text-[var(--grass-dark)]">{EVENT.venue}</p>
          <p className="text-sm leading-snug">{EVENT.address}</p>
        </div>
        <div className="col-span-2">
          <p className="detail-label">Cómo vestir</p>
          <p className="mt-1 font-semibold text-[var(--grass-dark)]">Playera de tu equipo favorito</p>
          <p className="text-sm text-[var(--ink)]/70">Opcional. Si no puedes o no quieres, no hay problema.</p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <a
          href={mapsLink}
          target="_blank"
          rel="noreferrer"
          className="primary-link"
        >
          Cómo llegar
        </a>
        <button
          type="button"
          onClick={() => setMapOpen((current) => !current)}
          aria-expanded={mapOpen}
          className="secondary-button"
        >
          {mapOpen ? "Cerrar mapa" : "Ver mapa"}
        </button>
      </div>

      {mapOpen && (
        <iframe
          title={`Mapa de ${EVENT.venue}`}
          src={mapsEmbed}
          loading="lazy"
          className="mt-3 h-56 w-full rounded-2xl border-0"
        />
      )}

      <div className="mt-4 border-t border-[var(--grass)]/15 pt-4">
        <p className="detail-label mb-2">Agregar al calendario</p>
        <CalendarButtons compact />
      </div>
    </section>
  );
}

"use client";

// Muestra los detalles del evento y el mapa de ubicación.
import { useState } from "react";
import { EVENT, mapsEmbed, mapsLink } from "@/lib/event";

export default function EventDetails() {
  const [mapOpen, setMapOpen] = useState(false);

  return (
    <section className="scoreboard p-5">
      <p className="font-[family-name:var(--font-display)] text-4xl leading-none text-[var(--whistle)]">
        SÁB 6 FEB · 19:00 HR
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="detail-label">Dónde</p>
          <p className="mt-1 font-bold">{EVENT.venue}</p>
          <p className="text-sm leading-snug">{EVENT.address}</p>
        </div>
        <div>
          <p className="detail-label">Cómo vestir</p>
          <p className="mt-1 font-bold">Playera de tu equipo favorito</p>
          <p className="text-sm opacity-80">Opcional. Si no puedes o no quieres, no hay problema.</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <a href={mapsLink} target="_blank" rel="noreferrer" className="primary-link">
          Cómo llegar
        </a>
        <button
          type="button"
          onClick={() => setMapOpen((current) => !current)}
          aria-expanded={mapOpen}
          className="secondary-button on-dark"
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
    </section>
  );
}

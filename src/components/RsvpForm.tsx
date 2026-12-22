"use client";

// Coordina el flujo de confirmación de asistencia y elección de mesa.
import { useState } from "react";
import { EVENT, TABLES } from "@/lib/event";
import EventDetails from "@/components/EventDetails";
import Splash from "@/components/Splash";
import TablePicker, { type Rsvp } from "@/components/TablePicker";
import { CalendarButtons } from "@/components/CalendarButtons";

const DEMO: Rsvp[] = [
  { name: "Ana Martínez López", table: 1, people: 5 },
  { name: "Luis Hernández Cruz", table: 1, people: 4 },
  { name: "Familia Gómez Ruiz", table: 3, people: 12 },
  { name: "Carla Soto Vega", table: 5, people: 2 },
];

export default function RsvpForm() {
  const [view, setView] = useState<"inicio" | "formulario" | "confirmacion">("inicio");
  const [open] = useState(() => Date.now() < new Date(EVENT.deadline).getTime());
  const [rsvps, setRsvps] = useState<Rsvp[]>(DEMO);
  const [name, setName] = useState("");
  const [going, setGoing] = useState(true);
  const [people, setPeople] = useState(1);
  const [table, setTable] = useState(0);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  function changeView(next: "inicio" | "formulario" | "confirmacion") {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setPeopleCount(next: number) {
    const bounded = Math.min(TABLES.seats, Math.max(1, next));
    setPeople(bounded);
    setTable(0);
  }

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (name.trim().split(/\s+/).length < 2) {
      setError("Escribe tu nombre y apellido.");
      return;
    }
    if (going && !table) {
      setError("Elige una mesa.");
      return;
    }

    setError("");
    if (going) {
      setRsvps([...rsvps, { name: name.trim(), table, people }]);
      setDone(`Listo, ${name.trim()}. Te esperamos en la mesa ${table}.`);
    } else {
      setDone(`Gracias por avisar, ${name.trim()}. Te vamos a extrañar.`);
    }
    changeView("confirmacion");
  }

  if (view === "inicio") {
    return <Splash open={open} onConfirm={() => changeView(open ? "formulario" : "inicio")} />;
  }

  if (view === "confirmacion") {
    return (
      <main className="confirmation-shell min-h-[100dvh] px-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <section className="mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-3rem)] max-w-lg flex-col justify-center">
          <div className="rounded-[2rem] bg-[var(--chalk)] p-7 text-center text-[var(--ink)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--whistle)] text-3xl text-[var(--grass-dark)]" aria-hidden="true">✓</div>
            <h1 className="mt-5 font-[family-name:var(--font-display)] text-5xl leading-none text-[var(--grass-dark)]">
              Confirmación enviada
            </h1>
            <p className="mt-4 text-lg font-semibold">{done}</p>
            {going && <p className="mt-2 text-sm text-[var(--ink)]/65">Mesa {table} · {people} {people === 1 ? "persona" : "personas"}</p>}
            <div className="mt-6 text-[var(--grass)]">
              <CalendarButtons />
            </div>
          </div>
          <button type="button" onClick={() => changeView("inicio")} className="secondary-button mx-auto mt-5 w-full max-w-xs">
            Volver al inicio
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="details-shell min-h-[100dvh] px-4 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center">
          <button type="button" onClick={() => changeView("inicio")} className="back-button" aria-label="Volver al inicio">
            <span aria-hidden="true">←</span>
            <span>Inicio</span>
          </button>
        </div>

        <EventDetails />

        <form onSubmit={send} className="mt-4 rounded-[2rem] bg-[var(--chalk)] p-5 text-[var(--ink)] sm:p-7" noValidate>
          <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--grass-dark)]">Confirma tu asistencia</p>
          <p className="mt-1 text-sm font-semibold text-[var(--ink)]/70">Antes del 30 de enero</p>

          <div className="mt-6">
            <label htmlFor="guest-name" className="section-title">Nombre y apellido</label>
            <input
              id="guest-name"
              className="form-field mt-2"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              placeholder="Ej. María López"
              type="text"
            />
          </div>

          <fieldset className="mt-6">
            <legend className="section-title">¿Asistirás?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setGoing(true)} aria-pressed={going} className={`attendance-toggle ${going ? "attendance-selected" : ""}`}>
                Sí asistiré
              </button>
              <button type="button" onClick={() => setGoing(false)} aria-pressed={!going} className={`attendance-toggle ${!going ? "attendance-selected" : ""}`}>
                No podré
              </button>
            </div>
          </fieldset>

          {going && (
            <div className="mt-7">
              <p className="section-title">Número de personas</p>
              <p className="mt-1 text-sm text-[var(--ink)]/70">Incluyéndote a ti</p>
              <div className="mt-3 flex min-h-14 items-center justify-between rounded-2xl border-2 border-[var(--grass)]/20 px-2">
                <button type="button" onClick={() => setPeopleCount(people - 1)} disabled={people <= 1} className="counter-button" aria-label="Restar una persona">−</button>
                <output className="min-w-24 text-center font-[family-name:var(--font-display)] text-4xl text-[var(--grass-dark)]" aria-live="polite">{people}</output>
                <button type="button" onClick={() => setPeopleCount(people + 1)} disabled={people >= TABLES.seats} className="counter-button" aria-label="Agregar una persona">+</button>
              </div>
            </div>
          )}

          {going && (
            <div className="mt-7">
              <TablePicker rsvps={rsvps} people={people} table={table} onSelect={setTable} />
            </div>
          )}

          {error && <p role="alert" className="mt-5 rounded-xl bg-[var(--card)]/10 px-4 py-3 font-bold text-[var(--card)]">{error}</p>}

          <button type="submit" className="submit-button mt-6">Confirmar</button>
        </form>
      </div>
    </main>
  );
}

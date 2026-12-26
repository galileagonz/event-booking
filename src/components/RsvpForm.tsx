
"use client";

import { useEffect, useState } from "react";
import { EVENT, TABLES } from "@/lib/event";
import { supabase } from "@/lib/supabase";

import EventDetails from "@/components/EventDetails";
import Splash from "@/components/Splash";
import TablePicker, {
  type TableOccupancy,
} from "@/components/TablePicker";
import { CalendarButtons } from "@/components/CalendarButtons";

export default function RsvpForm() {
  const [view, setView] = useState<
    "inicio" | "formulario" | "confirmacion"
  >("inicio");

  const [open] = useState(
    () => Date.now() < new Date(EVENT.deadline).getTime()
  );

  const [tables, setTables] = useState<TableOccupancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [going, setGoing] = useState(true);
  const [people, setPeople] = useState(1);
  const [table, setTable] = useState(0);

  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [managementToken, setManagementToken] = useState<string | null>(null);

  const selectedTable = tables.find(
    (item) => item.table_number === table
  );

  const cannotConfirm =
    going &&
    table !== 0 &&
    (
      !selectedTable ||
      selectedTable.blocked ||
      selectedTable.available < people
    );

  // Consultar ocupación real de las mesas.
  async function loadTables() {
    setLoading(true);

    const { data, error } = await supabase.rpc(
      "get_table_occupancy"
    );

    if (error) {
      console.error("Error al consultar mesas:", error);
      setError("No se pudo consultar la disponibilidad de las mesas.");
    } else {
      setTables(data as TableOccupancy[]);
      setError("");
    }

    setLoading(false);
  }

  // Cargar disponibilidad al iniciar el componente.
  useEffect(() => {
    loadTables();
  }, []);

  function changeView(
    next: "inicio" | "formulario" | "confirmacion"
  ) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setPeopleCount(next: number) {
    const bounded = Math.min(
      TABLES.seats,
      Math.max(1, next)
    );

    setPeople(bounded);
    setError("");
  }

  // Enviar reservación a Supabase.
  async function send(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!open) {
      setError("El periodo de confirmaciones ha terminado.");
      return;
    }

    if (name.trim().split(/\s+/).length < 2) {
      setError("Escribe tu nombre y apellido.");
      return;
    }

    if (!email.trim()) {
      setError("Escribe tu correo electrónico.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Escribe un correo electrónico válido.");
      return;
    }

    if (going) {
      if (!table) {
        setError("Elige una mesa.");
        return;
      }

      const selected = tables.find(
        (item) => item.table_number === table
      );

      if (
        !selected ||
        selected.blocked ||
        selected.available < people
      ) {
        setTable(0);
        await loadTables();
        setError(
          "La mesa seleccionada ya no tiene suficientes lugares."
        );
        return;
      }
    }

    setError("");
    setSending(true);

    // Evita el doble punto si el nombre termina en "."
    const shownName = name.trim().replace(/\.+$/, "");

    try {
      if (going) {
        const { data: token, error: reservationError } =
          await supabase.rpc("create_reservation", {
            p_name: name.trim(),
            p_email: email.trim(),
            p_people: people,
            p_table_number: table,
          });



        if (reservationError) {
          console.error(
            "Error al registrar reservación:",
            reservationError
          );

          setTable(0);
          await loadTables();
          setError(
            reservationError.message.includes("dispon")
              ? "La mesa ya no tiene suficientes lugares. Elige otra."
              : "No se pudo registrar tu reservación. Intenta nuevamente."
          );
          return;
        }

        if (!token) {
          setError("No se recibió el enlace de gestión.");
          return;
        }

        setManagementToken(token);

        setDone(
          `Listo, ${shownName}. Tu reservación es para ${people} ${
            people === 1 ? "persona" : "personas"
          } en la mesa ${table}.`
        );

        await loadTables();
      } else {
        const { error: declineError } = await supabase.rpc(
          "register_attendance_decline",
          { p_name: name.trim(), p_email: email.trim() }
        );

        if (declineError) {
          // Caso esperado: no es una falla, solo se avisa al invitado.
          if (declineError.message.includes("ya tiene una reserv")) {
            setError(
              "Este correo ya tiene una reservación. Para no asistir, cancélala desde tu enlace de gestión."
            );
            return;
          }

          console.error(
            `Error al registrar respuesta: ${declineError.code} - ${declineError.message}`
          );
          setError(
            `No se pudo guardar tu respuesta. Intenta nuevamente. (${declineError.code})`
          );
          return;
        }

        setDone(
          `Gracias por avisar, ${shownName}. Te vamos a extrañar.`
        );
      }

      changeView("confirmacion");
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error inesperado. Intenta nuevamente.");
    } finally {
      setSending(false);
    }
  }

  // Pantalla inicial.
  if (view === "inicio") {
    return (
      <Splash
        open={open}
        onConfirm={() => changeView("formulario")}
      />
    );
  }

  // Pantalla de confirmación.
  if (view === "confirmacion") {
    return (
      <main className="confirmation-shell min-h-[100dvh] px-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
        <section className="mx-auto flex min-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-3.5rem)] max-w-md flex-col justify-center text-center">
          <h1 className="font-[family-name:var(--font-display)] text-7xl leading-none text-[var(--whistle)]">
            {going ? "¡GOOOL!" : "Aviso recibido"}
          </h1>

          <div className="mt-5 overflow-hidden rounded-3xl bg-[var(--chalk)] text-[var(--ink)]">
            {going && (
              <p className="bg-[var(--whistle)] py-2 text-xs font-extrabold tracking-[0.2em] text-[var(--grass-dark)]">
                ★ BOLETO DE ENTRADA ★
              </p>
            )}

            <p className="p-6 text-lg font-semibold">{done}</p>

            {going && (
              <div className="ticket-cut mx-4 grid grid-cols-2 py-4">
                <p>
                  <span className="detail-label block">Mesa</span>
                  <span className="font-[family-name:var(--font-display)] text-7xl leading-none">
                    {table}
                  </span>
                </p>
                <p>
                  <span className="detail-label block">
                    {people === 1 ? "Persona" : "Personas"}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-7xl leading-none">
                    {people}
                  </span>
                </p>
              </div>
            )}

            {going && (
              <div className="ticket-cut mx-4 py-4 text-[var(--grass)]">
                <CalendarButtons />
              </div>
            )}
          </div>

          {going && managementToken && (
            <a
              href={`/gestion?token=${encodeURIComponent(managementToken)}`}
              className="primary-link mt-6 w-full"
            >
              Gestionar mi reservación
            </a>
          )}

          <button
            type="button"
            onClick={() => changeView("inicio")}
            className="secondary-button on-dark mx-auto mt-4 w-full"
          >
            Volver al inicio
          </button>
        </section>
      </main>
    );
  }

  // Formulario.
  return (
    <main className="details-shell min-h-[100dvh] px-4 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center">
          <button
            type="button"
            onClick={() => changeView("inicio")}
            className="back-button"
            aria-label="Volver al inicio"
          >
            <span aria-hidden="true">←</span>
            <span>Inicio</span>
          </button>
        </div>

        <EventDetails />

        <form
          onSubmit={send}
          className="mt-4 rounded-[2rem] bg-[var(--chalk)] p-5 text-[var(--ink)] sm:p-7"
          noValidate
        >
          <p className="font-[family-name:var(--font-display)] text-4xl uppercase text-[var(--grass-dark)]">
            Confirma tu asistencia
          </p>

          <p className="mt-1 text-sm font-semibold text-[var(--ink)]/70">
            Antes del 30 de enero
          </p>

          {/* Nombre */}
          <div className="mt-6">
            <label htmlFor="guest-name" className="section-title">
              Nombre y apellido
            </label>

            <input
              id="guest-name"
              className="form-field mt-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Ej. María López"
              type="text"
              required
            />
          </div>

          {/* Correo */}
          <div className="mt-5">
            <label htmlFor="guest-email" className="section-title">
              Correo electrónico
            </label>

            <input
              id="guest-email"
              className="form-field mt-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="Ej. maria@gmail.com"
              type="email"
              required
            />

            {going && (
              <p className="mt-1 text-sm text-[var(--ink)]/60">
                Te enviaremos los detalles de tu reservación.
              </p>
            )}
          </div>

          {/* Asistencia */}
          <fieldset className="mt-6">
            <legend className="section-title">
              ¿Juegas este partido?
            </legend>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setGoing(true);
                  setError("");
                }}
                aria-pressed={going}
                className={`attendance-toggle ${
                  going ? "attendance-selected" : ""
                }`}
              >
                ¡Sí voy!
              </button>

              <button
                type="button"
                onClick={() => {
                  setGoing(false);
                  setTable(0);
                  setError("");
                }}
                aria-pressed={!going}
                className={`attendance-toggle ${
                  !going ? "attendance-selected" : ""
                }`}
              >
                No podré
              </button>
            </div>
          </fieldset>

          {/* Número de personas */}
          {going && (
            <div className="mt-7">
              <p className="section-title">
                Número de personas
              </p>

              <p className="mt-1 text-sm text-[var(--ink)]/70">
                Incluyéndote a ti.
              </p>

              <div className="mt-3 flex min-h-14 items-center justify-between rounded-2xl border-2 border-[var(--grass)]/20 px-2">
                <button
                  type="button"
                  onClick={() => setPeopleCount(people - 1)}
                  disabled={people <= 1}
                  className="counter-button"
                  aria-label="Restar una persona"
                >
                  −
                </button>

                <output className="min-w-24 text-center font-[family-name:var(--font-display)] text-4xl text-[var(--grass-dark)]">
                  {people}
                </output>

                <button
                  type="button"
                  onClick={() => setPeopleCount(people + 1)}
                  disabled={people >= TABLES.seats}
                  className="counter-button"
                  aria-label="Agregar una persona"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Mesas */}
          {going && (
            <div className="mt-7">
              <TablePicker
                tables={tables}
                people={people}
                table={table}
                onSelect={setTable}
                loading={loading}
              />

              <button
                type="button"
                onClick={loadTables}
                disabled={loading}
                className="mt-3 text-sm font-bold text-[var(--grass-dark)] underline disabled:opacity-50"
              >
                Actualizar disponibilidad
              </button>
            </div>
          )}

          {/* Errores */}
          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl bg-[var(--card)]/10 px-4 py-3 font-bold text-[var(--card)]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={
              !open ||
              sending ||
              (going && (loading || cannotConfirm))
            }
            className="submit-button mt-6 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? "Enviando..." : "Confirmar"}
          </button>
        </form>
      </div>
    </main>
  );
}

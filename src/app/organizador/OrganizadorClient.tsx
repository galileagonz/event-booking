// Gestiona el acceso y muestra los datos autorizados del evento.
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type Reservation = {
  id: string;
  name: string;
  email: string;
  people: number;
  table_number: number;
  status: string;
  created_at: string;
};

type AttendanceDecline = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

type DashboardStatus =
  | "checking"
  | "signed-out"
  | "unauthorized"
  | "ready"
  | "error";

type DashboardTab = "reservations" | "declines";

export default function OrganizadorClient() {
  const [status, setStatus] = useState<DashboardStatus>("checking");
  const [session, setSession] = useState<Session | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [declines, setDeclines] = useState<AttendanceDecline[]>([]);
  const [activeTab, setActiveTab] = useState<DashboardTab>("reservations");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async (currentSession: Session, isActive: () => boolean = () => true) => {
      setStatus("checking");
      setError("");

      const { data: isOrganizer, error: authorizationError } =
        await supabase.rpc("is_event_organizer");

      if (!isActive()) return;

      if (authorizationError) {
        setError(authorizationError.message);
        setStatus("error");
        return;
      }

      if (!isOrganizer) {
        setSession(currentSession);
        setStatus("unauthorized");
        return;
      }

      const [reservationResult, declineResult] = await Promise.all([
        supabase
          .from("reservations")
          .select("id, name, email, people, table_number, status, created_at")
          .order("created_at", { ascending: false }),
        supabase
          .from("attendance_declines")
          .select("id, name, email, created_at")
          .order("created_at", { ascending: false }),
      ]);

      if (!isActive()) return;

      if (reservationResult.error || declineResult.error) {
        setError(
          reservationResult.error?.message ??
            declineResult.error?.message ??
            "No se pudieron cargar los datos."
        );
        setStatus("error");
        return;
      }

      setSession(currentSession);
      setReservations(reservationResult.data ?? []);
      setDeclines(declineResult.data ?? []);
      setStatus("ready");
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: sessionError } = await supabase.auth.getSession();

      if (!active) return;

      if (sessionError) {
        setError(sessionError.message);
        setStatus("error");
        return;
      }

      if (!data.session) {
        setStatus("signed-out");
        return;
      }

      setSession(data.session);
      await loadDashboard(data.session, () => active);
    }

    void initialize().catch((caughtError: unknown) => {
      if (!active) return;
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Ocurrió un error inesperado."
      );
      setStatus("error");
    });

    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        setError(signInError.message);
        setStatus("signed-out");
        return;
      }

      if (!data.session) {
        setError("Supabase no devolvió una sesión válida.");
        setStatus("signed-out");
        return;
      }

      setSession(data.session);
      await loadDashboard(data.session);
    } catch (caughtError: unknown) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Ocurrió un error inesperado."
      );
      setStatus("signed-out");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    setSession(null);
    setReservations([]);
    setDeclines([]);
    setError("");
    setStatus("signed-out");
  }

  const totalPeople = reservations.reduce(
    (total, reservation) => total + reservation.people,
    0
  );

  return (
    <main className="min-h-screen px-4 py-8 text-[#f6f8f3] sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#ffd23f]">
              Fiesta familiar
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl sm:text-5xl">
              Panel del organizador
            </h1>
          </div>
          <Link
            className="rounded-full border border-white/50 px-4 py-2 font-semibold hover:bg-white/10"
            href="/"
          >
            Volver a la invitación
          </Link>
        </header>

        {status === "checking" && (
          <section className="rounded-2xl border border-white/20 bg-black/20 p-6">
            <p>Verificando el acceso...</p>
          </section>
        )}

        {status === "signed-out" && (
          <section className="mx-auto max-w-md rounded-2xl border border-white/20 bg-black/20 p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Iniciar sesión</h2>
            <p className="mt-2 text-white/75">
              Acceso reservado a las cuentas autorizadas por el organizador.
            </p>
            <form className="mt-6 space-y-4" onSubmit={handleSignIn}>
              <div>
                <label className="mb-1 block font-semibold" htmlFor="email">
                  Correo
                </label>
                <input
                  autoComplete="username"
                  className="w-full rounded-lg border border-white/30 bg-white px-3 py-3 text-gray-900"
                  id="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold" htmlFor="password">
                  Contraseña
                </label>
                <input
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-white/30 bg-white px-3 py-3 text-gray-900"
                  id="password"
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </div>
              {error && (
                <p className="rounded-lg bg-red-950/70 p-3 text-sm" role="alert">
                  {error}
                </p>
              )}
              <button
                className="w-full rounded-lg bg-[#ffd23f] px-4 py-3 font-bold text-[#183126] hover:bg-yellow-300 disabled:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Verificando..." : "Entrar"}
              </button>
            </form>
          </section>
        )}

        {status === "unauthorized" && (
          <section className="mx-auto max-w-lg rounded-2xl border border-red-300/40 bg-red-950/40 p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Cuenta sin autorización</h2>
            <p className="mt-2 text-white/80">
              Iniciaste sesión, pero esta cuenta no tiene permiso para ver el
              panel.
            </p>
            {error && <p className="mt-4 text-sm">{error}</p>}
            <button
              className="mt-6 rounded-lg border border-white/50 px-4 py-2 font-semibold hover:bg-white/10"
              onClick={handleSignOut}
              type="button"
            >
              Cerrar sesión
            </button>
          </section>
        )}

        {status === "error" && (
          <section className="rounded-2xl border border-red-300/40 bg-red-950/40 p-6">
            <h2 className="text-xl font-bold">No se pudo cargar el panel</h2>
            <p className="mt-2 break-words">{error}</p>
            {session && (
              <button
                className="mt-5 rounded-lg border border-white/50 px-4 py-2 font-semibold hover:bg-white/10"
                onClick={() => void loadDashboard(session)}
                type="button"
              >
                Intentar de nuevo
              </button>
            )}
          </section>
        )}

        {status === "ready" && (
          <>
            <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-black/20 p-4">
              <p className="break-all text-sm text-white/80">
                Sesión: {session?.user.email}
              </p>
              <div className="flex gap-3">
                <button
                  className="rounded-lg border border-white/50 px-4 py-2 font-semibold hover:bg-white/10"
                  onClick={() => session && void loadDashboard(session)}
                  type="button"
                >
                  Actualizar
                </button>
                <button
                  className="rounded-lg bg-white/10 px-4 py-2 font-semibold hover:bg-white/20"
                  onClick={handleSignOut}
                  type="button"
                >
                  Cerrar sesión
                </button>
              </div>
            </section>

            <section
              aria-label="Resumen de respuestas"
              className="mb-6 grid gap-4 sm:grid-cols-3"
            >
              <article className="rounded-2xl border border-white/20 bg-black/20 p-5">
                <p className="text-sm text-white/70">Reservaciones</p>
                <p className="mt-1 text-3xl font-bold">{reservations.length}</p>
              </article>
              <article className="rounded-2xl border border-white/20 bg-black/20 p-5">
                <p className="text-sm text-white/70">Personas confirmadas</p>
                <p className="mt-1 text-3xl font-bold">{totalPeople}</p>
              </article>
              <article className="rounded-2xl border border-white/20 bg-black/20 p-5">
                <p className="text-sm text-white/70">No asistirán</p>
                <p className="mt-1 text-3xl font-bold">{declines.length}</p>
              </article>
            </section>

            <section className="overflow-hidden rounded-2xl border border-white/20 bg-black/20">
              <div className="flex flex-wrap gap-2 border-b border-white/15 p-4">
                <button
                  aria-pressed={activeTab === "reservations"}
                  className={`rounded-full px-4 py-2 font-semibold ${
                    activeTab === "reservations"
                      ? "bg-[#ffd23f] text-[#183126]"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                  onClick={() => setActiveTab("reservations")}
                  type="button"
                >
                  Reservaciones ({reservations.length})
                </button>
                <button
                  aria-pressed={activeTab === "declines"}
                  className={`rounded-full px-4 py-2 font-semibold ${
                    activeTab === "declines"
                      ? "bg-[#ffd23f] text-[#183126]"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                  onClick={() => setActiveTab("declines")}
                  type="button"
                >
                  No asistirán ({declines.length})
                </button>
              </div>

              {activeTab === "reservations" ? (
                reservations.length === 0 ? (
                  <p className="p-6 text-white/75">
                    Todavía no hay reservaciones.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead className="bg-white/5 text-white/70">
                        <tr>
                          <th className="px-4 py-3">Nombre</th>
                          <th className="px-4 py-3">Correo</th>
                          <th className="px-4 py-3">Personas</th>
                          <th className="px-4 py-3">Mesa</th>
                          <th className="px-4 py-3">Estado</th>
                          <th className="px-4 py-3">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {reservations.map((reservation) => (
                          <tr key={reservation.id}>
                            <td className="px-4 py-3 font-semibold">
                              {reservation.name}
                            </td>
                            <td className="px-4 py-3">{reservation.email}</td>
                            <td className="px-4 py-3">{reservation.people}</td>
                            <td className="px-4 py-3">
                              {reservation.table_number}
                            </td>
                            <td className="px-4 py-3">{reservation.status}</td>
                            <td className="px-4 py-3">
                              {new Date(reservation.created_at).toLocaleString(
                                "es-MX"
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : declines.length === 0 ? (
                <p className="p-6 text-white/75">
                  Todavía no hay respuestas de no asistencia.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead className="bg-white/5 text-white/70">
                      <tr>
                        <th className="px-4 py-3">Nombre</th>
                        <th className="px-4 py-3">Correo</th>
                        <th className="px-4 py-3">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {declines.map((decline) => (
                        <tr key={decline.id}>
                          <td className="px-4 py-3 font-semibold">
                            {decline.name}
                          </td>
                          <td className="px-4 py-3">{decline.email}</td>
                          <td className="px-4 py-3">
                            {new Date(decline.created_at).toLocaleString(
                              "es-MX"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

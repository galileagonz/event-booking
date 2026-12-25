
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { TABLES } from "@/lib/event";
import ManagementTablePicker from "@/components/ManagementTablePicker";

type Reservation = {
  name: string;
  people: number;
  table_number: number;
  status: string;
};

type TableInfo = {
  table_number: number;
  capacity: number;
  occupied: number;
  available: number;
  blocked: boolean;
};

export default function GestionClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [reservation, setReservation] =
    useState<Reservation | null>(null);

  const [tables, setTables] = useState<TableInfo[]>([]);
  const [people, setPeople] = useState(1);
  const [newTable, setNewTable] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadReservation() {
    if (!token) {
      setError("El enlace de gestión no es válido.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const { data, error: queryError } = await supabase.rpc(
      "get_reservation_by_token",
      { p_token: token }
    );

    if (queryError || !data || data.length === 0) {
      setError("No encontramos esta reservación.");
      setReservation(null);
      setLoading(false);
      return;
    }

    const current = data[0] as Reservation;

    setReservation(current);
    setPeople(current.people);
    setNewTable(current.table_number);

    const { data: occupancy, error: occupancyError } =
      await supabase.rpc("get_table_occupancy");

    if (occupancyError) {
      setError("No se pudo consultar la disponibilidad de mesas.");
    } else {
      setTables(occupancy as TableInfo[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadReservation();
  }, [token]);

  function getAvailable(tableNumber: number) {
    const item = tables.find(
      (table) => table.table_number === tableNumber
    );

    if (!item) return 0;

    // En la mesa actual recuperamos los lugares
    // ocupados por nuestra propia reservación.
    return (
      item.available +
      (tableNumber === reservation?.table_number
        ? reservation.people
        : 0)
    );
  }

  function canUseTable(tableNumber: number) {
    const item = tables.find(
      (table) => table.table_number === tableNumber
    );

    if (!item || item.blocked) return false;

    return getAvailable(tableNumber) >= people;
  }

  const hasChanges =
    !!reservation &&
    (people !== reservation.people ||
      newTable !== reservation.table_number);

  const canSave =
    !!reservation &&
    hasChanges &&
    canUseTable(newTable);

  async function saveChanges() {
    if (!token || !reservation || !canSave) return;

    setSaving(true);
    setError("");
    setMessage("");

    const { error: updateError } = await supabase.rpc(
      "update_reservation_details",
      {
        p_token: token,
        p_people: people,
        p_new_table_number: newTable,
      }
    );

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setMessage("Tu reservación se actualizó correctamente.");

    await loadReservation();
    setSaving(false);
  }

  async function cancelReservation() {
    if (!token) return;

    const confirmed = window.confirm(
      "¿Estás seguro de que deseas cancelar tu reservación?"
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setMessage("");

    const { error: cancelError } = await supabase.rpc(
      "cancel_reservation",
      { p_token: token }
    );

    if (cancelError) {
      setError(cancelError.message);
    } else {
      setReservation((current) =>
        current ? { ...current, status: "cancelled" } : null
      );

      setMessage("Tu reservación ha sido cancelada.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="confirmation-shell flex min-h-screen items-center justify-center p-6">
        <p className="text-[var(--chalk)]">
          Consultando reservación...
        </p>
      </main>
    );
  }

  if (!reservation) {
    return (
      <main className="confirmation-shell flex min-h-screen items-center justify-center p-6">
        <section className="w-full max-w-md rounded-3xl bg-[var(--chalk)] p-7 text-center text-[var(--ink)]">
          <h1 className="text-3xl font-bold text-[var(--grass-dark)]">
            Reservación no disponible
          </h1>

          <p className="mt-3">{error}</p>

          <a href="/" className="primary-link mt-6 block">
            Volver a la invitación
          </a>
        </section>
      </main>
    );
  }

  const active = reservation.status === "confirmed";

  return (
    <main className="details-shell min-h-screen px-4 py-10">
      <section className="mx-auto max-w-lg rounded-3xl bg-[var(--chalk)] p-6 text-[var(--ink)] sm:p-8">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--grass-dark)]">
          Gestiona tu reservación
        </h1>

        <p className="mt-2">
          Hola, {reservation.name}.
        </p>

        <div className="mt-6 rounded-2xl border border-[var(--grass)]/20 p-4">
          <p>
            <strong>Estado:</strong>{" "}
            {active ? "Confirmada" : "Cancelada"}
          </p>

          <p className="mt-2">
            <strong>Mesa:</strong> {reservation.table_number}
          </p>

          <p className="mt-2">
            <strong>Personas:</strong> {reservation.people}
          </p>
        </div>

        {active && (
          <>
            <div className="mt-7">
              <h2 className="section-title">
                Modificar asistentes
              </h2>

              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  className="counter-button"
                  disabled={people <= 1 || saving}
                  onClick={() => setPeople((value) => value - 1)}
                >
                  −
                </button>

                <span className="text-3xl font-bold">
                  {people}
                </span>

                <button
                  type="button"
                  className="counter-button"
                  disabled={people >= TABLES.seats || saving}
                  onClick={() => setPeople((value) => value + 1)}
                >
                  +
                </button>
              </div>

              <p className="mt-2 text-center text-sm text-gray-600">
                Puedes modificar tu grupo de 1 a {TABLES.seats} personas.
              </p>
            </div>

            <div className="mt-7">
              <h2 className="section-title">
                Selecciona tu mesa
              </h2>

              <ManagementTablePicker
                tables={tables}
                people={people}
                currentTable={reservation.table_number}
                currentPeople={reservation.people}
                selectedTable={newTable}
                onSelect={setNewTable}
                loading={false}
                disabled={saving}
              />
            </div>

            <button
              type="button"
              className="submit-button mt-6"
              disabled={saving || !canSave}
              onClick={saveChanges}
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>

            <button
              type="button"
              onClick={cancelReservation}
              disabled={saving}
              className="mt-8 w-full rounded-full border-2 border-red-600 px-5 py-3 font-bold text-red-700 disabled:opacity-50"
            >
              Cancelar reservación
            </button>
          </>
        )}

        {error && (
          <p role="alert" className="mt-5 text-sm font-bold text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="mt-5 text-sm font-bold text-[var(--grass-dark)]">
            {message}
          </p>
        )}

        <a
          href="/"
          className="mt-6 block text-center font-bold text-[var(--grass-dark)] underline"
        >
          Volver a la invitación
        </a>
      </section>
    </main>
  );
}


import { TABLES } from "@/lib/event";

export type TableOccupancy = {
  table_number: number;
  capacity: number;
  occupied: number;
  available: number;
  blocked: boolean;
  guests: string[];
};

type TablePickerProps = {
  tables: TableOccupancy[];
  people: number;
  table: number;
  onSelect: (table: number) => void;
  loading?: boolean;
};

export default function TablePicker({
  tables,
  people,
  table,
  onSelect,
  loading = false,
}: TablePickerProps) {
  const selectedTable = tables.find(
    (item) => item.table_number === table
  );

  const canReserve =
    !!selectedTable &&
    !selectedTable.blocked &&
    selectedTable.available >= people;

  return (
    <section aria-labelledby="table-heading">
      <h2 id="table-heading" className="display-title">
        Elige tu mesa
      </h2>

      <p className="mt-1 text-sm text-[var(--ink)]/70">
        Selecciona una mesa para consultar sus invitados y disponibilidad.
      </p>

      {loading && (
        <p className="mt-3 text-sm text-[var(--grass-dark)]">
          Actualizando disponibilidad...
        </p>
      )}

      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5">
        {Array.from(
          { length: TABLES.count },
          (_, index) => index + 1
        ).map((number) => {
          const item = tables.find(
            (t) => t.table_number === number
          );

          const blocked = item?.blocked ?? false;
          const free = item?.available ?? 0;
          const full = item ? free === 0 : false;
          const selected = table === number;

          const cannotReserve =
            !item || blocked || full || free < people;

          const few =
            !blocked && free > 0 && free <= 4;

          let stateClass = "table-available";

          if (blocked || full) {
            stateClass = "table-full";
          } else if (item && cannotReserve) {
            stateClass = "table-unavailable";
          } else if (few) {
            stateClass = "table-few";
          }

          // Porcentaje ocupado para la barra de cada mesa.
          const filled = item
            ? blocked
              ? 100
              : (item.occupied / item.capacity) * 100
            : 0;

          return (
            <button
              key={number}
              type="button"
              onClick={() => onSelect(number)}
              disabled={loading || !item}
              aria-pressed={selected}
              aria-label={
                blocked
                  ? `Mesa ${number}, bloqueada`
                  : `Mesa ${number}, ${free} lugares disponibles`
              }
              className={`table-button ${stateClass} ${
                selected ? "table-selected" : ""
              }`}
            >
              <span className="table-number">{number}</span>

              <span className="table-free">
                {blocked
                  ? "Bloqueada"
                  : !item
                    ? "Cargando"
                    : full
                      ? "Llena"
                      : `${free} ${free === 1 ? "libre" : "libres"}`}
              </span>

              <span className="seat-bar" aria-hidden="true">
                <span style={{ width: `${filled}%` }} />
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--ink)]/70">
        <span>🟢 Disponible</span>
        <span>🟡 Pocos lugares</span>
        <span>🔴 No disponible</span>
      </div>

      {selectedTable && (
        <div className="mt-4 rounded-2xl border-2 border-[var(--grass)]/15 bg-[var(--chalk)] p-4">
          <p className="font-bold text-[var(--grass-dark)]">
            Mesa {selectedTable.table_number}
          </p>

          <p className="mt-1 text-sm text-[var(--ink)]/70">
            {selectedTable.occupied} de{" "}
            {selectedTable.capacity} lugares ocupados.
            {" "}
            {selectedTable.available} disponibles.
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--grass)]/10">
            <div
              className="h-full rounded-full bg-[var(--grass)] transition-all"
              style={{
                width: `${
                  (selectedTable.occupied /
                    selectedTable.capacity) *
                  100
                }%`,
              }}
            />
          </div>

          <div className="mt-4">
            <p className="font-bold text-[var(--grass-dark)]">
              En esta mesa ya están:
            </p>

            {selectedTable.guests?.length > 0 ? (
              <ul className="mt-2 space-y-2 text-sm text-[var(--ink)]">
                {selectedTable.guests.map((guest, index) => (
                  <li key={index}>{guest}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[var(--ink)]/60">
                Todavía no hay invitados registrados.
              </p>
            )}
          </div>

          {canReserve ? (
            <p className="mt-4 text-sm font-bold text-[var(--grass-dark)]">
              Tu reservación: {people}{" "}
              {people === 1 ? "persona" : "personas"}
            </p>
          ) : (
            <p className="mt-4 text-sm font-bold text-red-600">
              Esta mesa no está disponible para nuevas reservaciones.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

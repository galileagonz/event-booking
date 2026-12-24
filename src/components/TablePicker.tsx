
import { TABLES } from "@/lib/event";

export type TableOccupancy = {
  table_number: number;
  capacity: number;
  occupied: number;
  available: number;
  blocked: boolean;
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

  return (
    <section aria-labelledby="table-heading">
      <h2 id="table-heading" className="section-title">
        Elige tu mesa
      </h2>

      <p className="mt-1 text-sm text-[var(--ink)]/70">
        Selecciona una mesa con suficientes lugares disponibles.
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
          const free = item?.available ?? TABLES.seats;
          const occupied = item?.occupied ?? 0;

          const full = free === 0;
          const noSpace =
            loading || !item || blocked || full || free < people;

          const few = !blocked && free > 0 && free <= 4;
          const selected = table === number;

          let stateClass = "table-available";

          if (full) stateClass = "table-full";
          else if (blocked || free < people)
            stateClass = "table-unavailable";
          else if (few) stateClass = "table-few";

          return (
            <button
              key={number}
              type="button"
              onClick={() => onSelect(number)}
              disabled={noSpace}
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
                      : `${free} libres`}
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
            {selectedTable.occupied} de {selectedTable.capacity} lugares ocupados.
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

          <p className="mt-4 text-sm font-bold text-[var(--grass-dark)]">
            Tu reservación: {people}{" "}
            {people === 1 ? "persona" : "personas"}
          </p>
        </div>
      )}
    </section>
  );
}

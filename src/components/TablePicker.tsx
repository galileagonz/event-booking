// Permite seleccionar una mesa y muestra los lugares disponibles.
import { TABLES } from "@/lib/event";

export type Rsvp = { name: string; table: number; people: number };

type TablePickerProps = {
  rsvps: Rsvp[];
  people: number;
  table: number;
  onSelect: (table: number) => void;
};

export default function TablePicker({ rsvps, people, table, onSelect }: TablePickerProps) {
  const taken = (number: number) =>
    rsvps.filter((rsvp) => rsvp.table === number).reduce((sum, rsvp) => sum + rsvp.people, 0);

  const tables = Array.from({ length: TABLES.count }, (_, index) => index + 1);

  return (
    <section aria-labelledby="table-heading">
      <h2 id="table-heading" className="section-title">Elige tu mesa</h2>
      <p className="mt-1 text-sm text-[var(--ink)]/70">Las mesas muestran los lugares disponibles.</p>

      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5">
        {tables.map((number) => {
          const blocked = TABLES.blocked.includes(number);
          const free = TABLES.seats - taken(number);
          const full = !blocked && free === 0;
          const noSpace = blocked || full || free < people;
          const few = !blocked && free > 0 && free <= 4;
          const selected = table === number;

          let stateClass = "table-available";
          if (full) stateClass = "table-full";
          else if (blocked || free < people) stateClass = "table-unavailable";
          else if (few) stateClass = "table-few";

          return (
            <button
              key={number}
              type="button"
              onClick={() => onSelect(number)}
              disabled={noSpace}
              aria-pressed={selected}
              className={`table-button ${stateClass} ${selected ? "table-selected" : ""}`}
            >
              <span className="table-number">{number}</span>
              <span className="table-free">
                {blocked ? "bloqueada" : full ? "llena" : `${free} libres`}
              </span>
            </button>
          );
        })}
      </div>

      {table > 0 && (
        <div className="mt-4 rounded-2xl border-2 border-[var(--grass)]/15 bg-[var(--chalk)] p-4">
          <p className="font-bold text-[var(--grass-dark)]">En la mesa {table} ya están:</p>
          {rsvps.filter((rsvp) => rsvp.table === table).length ? (
            <ul className="mt-2 space-y-1 text-[var(--ink)]">
              {rsvps
                .filter((rsvp) => rsvp.table === table)
                .map((rsvp) => (
                  <li key={rsvp.name}>
                    {rsvp.name} <span className="text-[var(--ink)]/60">({rsvp.people} {rsvp.people === 1 ? "persona" : "personas"})</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="mt-2 text-[var(--ink)]/70">Nadie todavía. Puedes ser el primero.</p>
          )}
        </div>
      )}
    </section>
  );
}

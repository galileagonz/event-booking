
"use client";

import { TABLES } from "@/lib/event";

type TableInfo = {
  table_number: number;
  capacity: number;
  occupied: number;
  available: number;
  blocked: boolean;
};

type Props = {
  tables: TableInfo[];
  people: number;
  currentTable: number;
  currentPeople: number;
  selectedTable: number;
  onSelect: (table: number) => void;
  loading: boolean;
  disabled?: boolean;
};

export default function ManagementTablePicker({
  tables,
  people,
  currentTable,
  currentPeople,
  selectedTable,
  onSelect,
  loading,
  disabled = false,
}: Props) {
  const numbers = Array.from(
    { length: TABLES.count },
    (_, index) => index + 1
  );

  return (
    <div className="mt-4">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {numbers.map((number) => {
          const item = tables.find(
            (table) => table.table_number === number
          );

          const blocked =
            item?.blocked ?? TABLES.blocked.includes(number);

          const free = item
            ? item.available +
              (number === currentTable ? currentPeople : 0)
            : 0;
        const displayedAvailability = item?.available ?? 0;
          const enough = !loading && !!item && free >= people;
          const few = enough && free <= 4;
          const selected = selectedTable === number;

          const unavailable = blocked || !enough;
          const isDisabled = disabled || unavailable;

          let colors =
            "border-red-300 bg-red-50 text-red-800";

          if (blocked) {
            colors = "border-gray-300 bg-gray-200 text-gray-500";
          } else if (enough && few) {
            colors = "border-yellow-400 bg-yellow-50 text-yellow-900";
          } else if (enough) {
            colors = "border-green-400 bg-green-50 text-green-900";
          }

          if (selected && enough && !blocked) {
            colors =
              "border-blue-700 bg-blue-100 text-blue-900 ring-2 ring-blue-500";
          }

          return (
            <button
              key={number}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelect(number)}
              className={`flex min-h-24 flex-col items-center justify-center rounded-xl border-2 p-3 transition ${colors} ${
                isDisabled
                  ? "cursor-not-allowed opacity-70"
                  : "hover:-translate-y-0.5 hover:shadow-md"
              }`}
            >
              <span className="text-lg font-extrabold">
                Mesa {number}
              </span>

              <span className="mt-1 text-xs font-semibold">
                {loading
                  ? "Cargando..."
                  : blocked
                    ? "Bloqueada"
                    : !item
                      ? "Sin datos"
                      : number === currentTable
                        ? `${displayedAvailability} libres`
                        : `${displayedAvailability} libres`}
              </span>

              {selected && (
                <span className="mt-1 text-[10px] font-bold uppercase">
                  Seleccionada
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm bg-green-400" />
          Disponible
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm bg-yellow-400" />
          Pocos lugares
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm bg-red-400" />
          Insuficiente
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded-sm bg-gray-400" />
          Bloqueada
        </span>
      </div>

      <p className="mt-3 text-sm text-gray-600">
        Selecciona una mesa con espacio para {people} asistentes.
      </p>
    </div>
  );
}

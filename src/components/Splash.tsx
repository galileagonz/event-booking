// Presenta la invitación inicial y permite entrar al formulario.
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { EVENT } from "@/lib/event";

type SplashProps = {
  open: boolean;
  onConfirm: () => void;
};

// Fecha de la fiesta (los meses empiezan en 0: 1 = febrero).
const PARTY_DAY = new Date(2027, 1, 6);

const subscribe = () => () => {};

function daysLeft() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((PARTY_DAY.getTime() - today.getTime()) / 86_400_000);
}

export default function Splash({ open, onConfirm }: SplashProps) {
  // En el servidor no se muestra; así no queda fija la fecha de compilación.
  const days = useSyncExternalStore(subscribe, daysLeft, () => null);

  return (
    <section className="splash splash-enter min-h-[100dvh] overflow-hidden px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <Link
        aria-label="Acceso al organizador"
        className="absolute right-4 top-[calc(env(safe-area-inset-top)+1rem)] z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/30 text-[var(--chalk)] backdrop-blur-sm transition-colors hover:border-[var(--whistle)] hover:text-[var(--whistle)]"
        href="/organizador"
        title="Acceso al organizador"
      >
        <svg
          aria-hidden="true"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.8"
          />
          <path
            d="M4.5 20a7.5 7.5 0 0 1 15 0M18 8.5h3m-1.5-1.5v3"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </Link>
      <div className="floodlights" aria-hidden="true" />
      <div className="pitch-lines" aria-hidden="true">
        <div className="pitch-circle" />
        <div className="pitch-half" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-between gap-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm font-bold tracking-[0.25em] text-[var(--whistle)]">★ ESTÁS INVITADO ★</p>
          <svg className="ball h-20 w-20" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="46" fill="#f6f8f3" />
            <path d="M50 32L67 45L61 65H39L33 45Z" fill="#0a2416" />
            <path d="M50 32V6M67 45L92 37M61 65L76 87M39 65L24 87M33 45L8 37" stroke="#0a2416" strokeWidth="4" />
          </svg>
        </div>

        <div>
          <p className="font-[family-name:var(--font-display)] text-3xl tracking-[0.2em]">FIESTA DE LA</p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(4.5rem,27vw,8rem)] leading-[0.9]">
            FAMILIA
            <span className="block text-[0.87em] text-[var(--whistle)]">DE EDDIE</span>
          </h1>
        </div>

        <div className="scoreboard w-full p-4">
          <p className="font-[family-name:var(--font-display)] text-3xl">SÁBADO 6 DE FEBRERO</p>
          <p className="flex flex-wrap justify-center gap-x-5 font-[family-name:var(--font-display)] text-3xl text-[var(--whistle)]">
            <span>19:00 HR</span>
            {days !== null && days >= 0 && (
              <span>
                {days === 0 ? "¡ES HOY!" : days === 1 ? "FALTA 1 DÍA" : `FALTAN ${days} DÍAS`}
              </span>
            )}
          </p>
          <p className="mt-1 text-lg font-semibold">{EVENT.venue}</p>
        </div>

        <div className="w-full">
          <button
            type="button"
            onClick={onConfirm}
            disabled={!open}
            className="min-h-14 w-full rounded-full bg-[var(--whistle)] px-6 text-lg font-bold text-[var(--grass-dark)] shadow-[0_6px_0_#9c7a00] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {open ? "Confirmar asistencia" : "Confirmaciones cerradas"}
          </button>
          {open && <p className="mt-4 text-sm">Confirma antes del 30 de enero</p>}
        </div>
      </div>
    </section>
  );
}

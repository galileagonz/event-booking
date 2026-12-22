// Presenta la invitación inicial y permite entrar al formulario.
import { EVENT } from "@/lib/event";

type SplashProps = {
  open: boolean;
  onConfirm: () => void;
};

export default function Splash({ open, onConfirm }: SplashProps) {
  return (
    <section className="splash splash-enter min-h-[100dvh] overflow-hidden px-5 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-[calc(env(safe-area-inset-top)+1.5rem)]">
      <div className="pitch-lines" aria-hidden="true">
        <div className="pitch-circle" />
        <div className="pitch-half" />
        <div className="pitch-ball">
          <span />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex min-h-full max-w-2xl flex-col items-center justify-between text-center">
        <p className="mt-2 text-sm font-semibold tracking-[0.18em] text-[var(--whistle)]">ESTÁS INVITADO</p>

        <div className="my-auto">
          <p className="font-[family-name:var(--font-display)] text-xl text-[var(--chalk)]/90">
            Fiesta de la
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(4.8rem,24vw,8rem)] leading-[0.78] text-[var(--chalk)]">
            FAMILIA
            <span className="block text-[var(--whistle)]">DE EDDIE</span>
          </h1>

          <div className="mx-auto mt-8 max-w-md border-y border-[var(--chalk)]/35 py-4">
            <p className="font-[family-name:var(--font-display)] text-3xl text-[var(--chalk)]">
              sábado 6 de febrero <span className="text-[var(--whistle)]">· 19:00 hr</span>
            </p>
            <p className="mt-1 text-lg font-semibold">{EVENT.venue}</p>
          </div>
        </div>

        <div className="w-full">
          <button
            type="button"
            onClick={onConfirm}
            disabled={!open}
            className="min-h-14 w-full rounded-full bg-[var(--whistle)] px-6 text-lg font-bold text-[var(--grass-dark)] shadow-[0_8px_0_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {open ? "Confirmar asistencia" : "Confirmaciones cerradas"}
          </button>
          {open && <p className="mt-4 text-sm text-[var(--chalk)]/85">Confirma antes del 30 de enero</p>}
        </div>
      </div>
    </section>
  );
}


import { Suspense } from "react";
import GestionClient from "../GestionClient";

export default function GestionPage() {
  return (
    <Suspense
      fallback={
        <main className="confirmation-shell flex min-h-screen items-center justify-center p-6">
          <p>Cargando reservación...</p>
        </main>
      }
    >
      <GestionClient />
    </Suspense>
  );
}

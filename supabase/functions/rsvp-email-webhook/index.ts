// Procesa webhooks de RSVP y envía correos de confirmación con Resend.
import { withSupabase } from "npm:@supabase/server@1";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringField(record: JsonRecord, field: string): string | null {
  const value = record[field];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function positiveIntegerField(
  record: JsonRecord,
  field: string
): number | null {
  const value = record[field];
  return typeof value === "number" && Number.isInteger(value) && value > 0
    ? value
    : null;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

async function sendEmail(
  apiKey: string,
  from: string,
  options: {
    to: string;
    subject: string;
    html: string;
    text: string;
    idempotencyKey: string;
  }
): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": options.idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
    }),
  });

  if (!response.ok) {
    console.error("Resend rejected an email request", response.status);
    throw new Error(`Email delivery failed with status ${response.status}`);
  }
}

function jsonResponse(body: JsonRecord, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export default {
  fetch: withSupabase({ auth: "secret" }, async (request) => {
    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405);
    }

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON payload" }, 400);
    }

    if (!isRecord(payload)) {
      return jsonResponse({ error: "Invalid JSON payload" }, 400);
    }

    const schema = stringField(payload, "schema");
    const eventType = stringField(payload, "type");
    const table = stringField(payload, "table");
    const record = payload.record;

    if (
      schema !== "public" ||
      eventType !== "INSERT" ||
      !table ||
      !["reservations", "attendance_declines"].includes(table) ||
      !isRecord(record)
    ) {
      return jsonResponse({ error: "Unsupported database event" }, 400);
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("RESEND_FROM");
    const adminEmail = Deno.env.get("ADMIN_NOTIFICATION_EMAIL");

    if (!apiKey || !from || !adminEmail) {
      console.error("Required email secrets are not configured");
      return jsonResponse({ error: "Email service is not configured" }, 500);
    }

    const id = stringField(record, "id");
    const name = stringField(record, "name");
    const email = stringField(record, "email");

    if (!id || !name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ error: "Database event is missing valid fields" }, 400);
    }

    const safeName = escapeHtml(name);

    try {
      if (table === "attendance_declines") {
        await sendEmail(apiKey, from, {
          to: adminEmail,
          subject: "Nueva respuesta: no podrá asistir",
          html: `<p>${safeName} indicó que no podrá asistir.</p><p>Correo: ${escapeHtml(email)}</p>`,
          text: `${name} indicó que no podrá asistir.\nCorreo: ${email}`,
          idempotencyKey: `attendance-decline/${id}`,
        });

        return jsonResponse({ sent: true });
      }

      const people = positiveIntegerField(record, "people");
      const tableNumber = positiveIntegerField(record, "table_number");
      const managementToken = stringField(record, "management_token");
      const status = stringField(record, "status");
      const siteUrl = Deno.env.get("PUBLIC_SITE_URL");

      if (status !== "confirmed") {
        return jsonResponse({ ignored: true });
      }

      if (!people || !tableNumber || !managementToken || !siteUrl) {
        console.error("Reservation email data or PUBLIC_SITE_URL is missing");
        return jsonResponse({ error: "Reservation email is not configured" }, 500);
      }

      let managementUrl: URL;
      try {
        managementUrl = new URL("/gestion", siteUrl);
        if (!["http:", "https:"].includes(managementUrl.protocol)) {
          throw new Error("Unsupported site URL protocol");
        }
      } catch {
        return jsonResponse({ error: "PUBLIC_SITE_URL is invalid" }, 500);
      }
      managementUrl.searchParams.set("token", managementToken);

      const guestMessage = `Hola, ${name}. Tu asistencia quedó confirmada para ${people} ${
        people === 1 ? "persona" : "personas"
      } en la mesa ${tableNumber}. Puedes gestionar tu reservación aquí: ${managementUrl}`;

      await Promise.all([
        sendEmail(apiKey, from, {
          to: email,
          subject: "Tu reservación está confirmada",
          html: `<p>Hola, ${safeName}.</p><p>Tu asistencia quedó confirmada para ${people} ${
            people === 1 ? "persona" : "personas"
          } en la mesa ${tableNumber}.</p><p><a href="${managementUrl.toString()}">Gestionar mi reservación</a></p>`,
          text: guestMessage,
          idempotencyKey: `reservation-confirmation/${id}`,
        }),
        sendEmail(apiKey, from, {
          to: adminEmail,
          subject: "Nueva confirmación de asistencia",
          html: `<p>Nueva reservación confirmada:</p><ul><li>Nombre: ${safeName}</li><li>Correo: ${escapeHtml(email)}</li><li>Personas: ${people}</li><li>Mesa: ${tableNumber}</li></ul>`,
          text: `Nueva reservación confirmada.\nNombre: ${name}\nCorreo: ${email}\nPersonas: ${people}\nMesa: ${tableNumber}`,
          idempotencyKey: `reservation-notification/${id}`,
        }),
      ]);

      return jsonResponse({ sent: true });
    } catch {
      console.error("Could not deliver RSVP notification emails");
      return jsonResponse({ error: "Email delivery failed" }, 502);
    }
  }),
};

# Event Invitation and RSVP

Web application for sharing a family event invitation, confirming attendance, and selecting a table. It is built with Next.js, React, and Tailwind CSS.

## Features

- Welcome screen with event details.
- RSVP form with name and number of guests.
- Visual selection of available or blocked tables.
- Private organizer panel at `/organizador`, linked from the invitation's home screen.
- RSVP confirmation summary.
- Link to Google Maps.
- Add the event to Google Calendar, Apple Calendar, or Outlook.

## Development

The project uses pnpm. Install the dependencies and start the local server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in the browser.

## Commands

```bash
pnpm dev    # Starts the development server
pnpm lint   # Runs ESLint
pnpm build  # Creates the production build
```

## Event Configuration

The main event data is located in `src/lib/event.ts`:

- Event information: host, title, venue, and address.
- Event date, RSVP deadline, and UTC dates.
- Number of tables, seats per table, and blocked tables.
- Google Maps links and calendar options.

The main components are located in `src/components/`:

- `Splash.tsx`: welcome screen.
- `RsvpForm.tsx`: RSVP flow.
- `TablePicker.tsx`: table selection.
- `EventDetails.tsx`: event details and location.
- `CalendarButtons.tsx`: calendar links.

## Deployment

The configuration generates a static site in the `out/` folder, compatible with services such as Cloudflare Pages or GitHub Pages.

After running `pnpm build`, publish the contents of `out/` to your selected hosting provider.

## Transactional email

RSVP emails are sent by the Supabase Edge Function in `supabase/functions/rsvp-email-webhook/`, not by the static site. Configure these Edge Function secrets before enabling database webhooks:

- `RESEND_API_KEY`: a Resend sending key.
- `RESEND_FROM`: the verified sender address. `onboarding@resend.dev` is only suitable for testing.
- `ADMIN_NOTIFICATION_EMAIL`: the organizer address for RSVP notifications.
- `PUBLIC_SITE_URL`: the public base URL used in guest management links.

Deploy the function with the Supabase CLI, then create `INSERT` database webhooks for `public.reservations` and `public.attendance_declines`, selecting this Edge Function and adding the Supabase secret key header. The function accepts only authenticated Supabase service-to-service webhook requests.

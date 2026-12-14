# Ha-Meem OS — Security & Compliance Intelligence Center

The security director's view of Ha-Meem OS: factory security posture, incidents and compliance.

<!-- TODO: add docs/screenshot.png (1440x900) -->

> **Demo · simulated data.** Figures, names, orders and events in this app are simulated. Brand names are illustrative and are not client data.

## Design notes

- Command overview: security posture, critical events, open incidents, camera health and headcount on site.
- Isometric digital twin of the factory with compliance-heatmap and camera layers.
- Incident timeline with state (open / acknowledged / dispatched / resolved) and an AI copilot.
- Dedicated routes for cameras, worker safety, vehicles, visitors, compliance, emergency and reports.

## Stack

TanStack Start (React, SSR) · TypeScript · Tailwind CSS · Radix UI · Recharts. Deploys to Vercel through Nitro.

## Run locally

```bash
bun install
bun run dev      # development server
bun run build    # production build to .vercel/output
```

## Structure

- `src/routes/`: cameras, compliance, copilot, emergency, incidents, index, reports, safety, settings, twin, vehicles, visitors
- `src/components/`: UI and views
- `src/server.ts`: SSR entry with error handling

---

Built by **Tanvir Tabassum** · [TDI (The Data Island)](https://www.thedataisland.com/) · [tanvir.cc](https://tanvir.cc)
All rights reserved.

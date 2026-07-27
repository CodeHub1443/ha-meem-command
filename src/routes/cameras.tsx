import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { Metric } from "@/components/hameem/bits";
import { CAMERAS, ZONE_BY_ID } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";

export const Route = createFileRoute("/cameras")({
  head: () => ({
    meta: [
      { title: "Live Cameras — Ha-Meem OS" },
      { name: "description", content: "Camera layer for Ha-Meem Factory 3: coverage, health, blind spots and AI analytics per camera with live preview." },
      { property: "og:title", content: "Live Cameras — Ha-Meem OS" },
      { property: "og:description", content: "Coverage, offline cameras and blind spots across the Ha-Meem factory estate." },
    ],
  }),
  component: () => (
    <Shell>
      <CamerasPage />
    </Shell>
  ),
});

function CamerasPage() {
  const { openCamera } = useHameem();
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"all" | "online" | "offline" | "degraded">("all");
  const list = CAMERAS.filter(
    (c) => (only === "all" || c.status === only) && `${c.id} ${c.name} ${ZONE_BY_ID[c.zoneId]?.name}`.toLowerCase().includes(q.toLowerCase()),
  );
  const offline = CAMERAS.filter((c) => c.status === "offline").length;

  return (
    <>
      <PageHeader title="Live Camera Layer" subtitle={`${CAMERAS.length} cameras indexed · 178 estate-wide`} />
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <Metric label="Online" value={CAMERAS.filter((c) => c.status === "online").length} tone="ok" />
        <Metric label="Degraded" value={CAMERAS.filter((c) => c.status === "degraded").length} tone="warn" />
        <Metric label="Offline" value={offline} tone="critical" hint="87 min coverage gap" />
        <Metric label="Blind spots flagged" value="3" hint="Yard NE, boiler rear, roof access" tone="warn" />
      </div>

      <div className="panel mb-3 flex flex-wrap gap-2 p-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search camera or zone…"
          className="h-9 min-w-56 flex-1 rounded-sm border border-border bg-surface px-3 text-sm outline-none focus:border-primary/60"
        />
        {(["all", "online", "degraded", "offline"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setOnly(s)}
            className={`rounded-sm border px-2.5 py-1.5 text-[11px] uppercase tracking-wider ${only === s ? "border-primary/60 bg-primary/15 text-primary" : "border-border bg-surface text-muted-foreground hover:text-foreground"}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => {
          const col = c.status === "online" ? "var(--ok)" : c.status === "degraded" ? "var(--warn)" : "var(--critical)";
          return (
            <button key={c.id} onClick={() => openCamera(c.id)} className="panel group p-3 text-left transition-colors hover:border-primary/50">
              <div className="relative mb-3 aspect-video overflow-hidden rounded-sm border border-border bg-[oklch(0.13_0.005_260)]">
                <div className="absolute inset-0 opacity-60" style={{ background: "repeating-linear-gradient(0deg, oklch(0.21 0.008 260) 0px, oklch(0.21 0.008 260) 1px, transparent 1px, transparent 4px)" }} />
                {c.status !== "offline" ? (
                  <div className="absolute inset-0 opacity-70 transition-transform group-hover:scale-105" style={{ background: "radial-gradient(120% 90% at 35% 25%, oklch(0.32 0.03 244 / 60%), transparent 65%)" }} />
                ) : (
                  <div className="absolute inset-0 grid place-items-center font-mono text-[11px]" style={{ color: "var(--critical)" }}>
                    NO SIGNAL
                  </div>
                )}
                <span className="absolute left-2 top-2 flex items-center gap-1.5 font-mono text-[10px]" style={{ color: col }}>
                  <span className="size-1.5 rounded-full" style={{ background: col }} /> {c.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="truncate text-sm">{c.name}</span>
                <span className="text-muted-foreground ml-auto font-mono text-[10px]">{c.id}</span>
              </div>
              <div className="text-muted-foreground mt-1 text-[11px]">
                {ZONE_BY_ID[c.zoneId]?.name} · {c.events24h} events/24h · {c.analytics.join(", ")}
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Truck } from "lucide-react";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { SectionTitle } from "@/components/hameem/bits";
import { Button } from "@/components/ui/button";
import { VEHICLES, ZONE_BY_ID, type Vehicle } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";

export const Route = createFileRoute("/vehicles")({
  head: () => ({
    meta: [
      { title: "Vehicle Tracking — Ha-Meem OS" },
      { name: "description", content: "Live vehicle tracking for Ha-Meem Factory 3: ANPR gate reads, yard dwell times, container seal verification and dock assignment." },
      { property: "og:title", content: "Vehicle Tracking — Ha-Meem OS" },
      { property: "og:description", content: "Track every truck, bus and visitor vehicle across the Ha-Meem estate in real time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Shell>
      <VehiclesPage />
    </Shell>
  ),
});

const statusTone: Record<Vehicle["status"], string> = {
  "in-yard": "var(--signal)",
  "at-dock": "var(--ok)",
  "in-transit": "var(--warn)",
  cleared: "var(--ok)",
  flagged: "var(--critical)",
};

const FILTERS = ["all", "flagged", "at-dock", "in-yard"] as const;

function VehiclesPage() {
  const { selectZone, pushLog, askCopilot } = useHameem();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [activeId, setActiveId] = useState<string>(VEHICLES[0].id);

  const rows = useMemo(() => (filter === "all" ? VEHICLES : VEHICLES.filter((v) => v.status === filter)), [filter]);
  const active = VEHICLES.find((v) => v.id === activeId) ?? VEHICLES[0];
  const overDwell = VEHICLES.filter((v) => v.dwellMin > 90).length;

  return (
    <>
      <PageHeader title="Vehicle Tracking" subtitle={`${VEHICLES.length} vehicles on site · ${overDwell} over dwell threshold`} />

      <div className="mb-4 grid gap-3 sm:grid-cols-4">
        {[
          { k: "On site", v: VEHICLES.length },
          { k: "At dock", v: VEHICLES.filter((v) => v.status === "at-dock").length },
          { k: "Seal pending", v: VEHICLES.filter((v) => v.seal === "pending" || v.seal === "broken").length },
          { k: "Dwell > 90 min", v: overDwell },
        ].map((m) => (
          <div key={m.k} className="panel p-4">
            <div className="label-xs">{m.k}</div>
            <div className="font-display text-2xl">{m.v}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="panel p-4">
          <SectionTitle
            right={
              <div className="flex gap-1">
                {FILTERS.map((f) => (
                  <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
                    {f}
                  </Button>
                ))}
              </div>
            }
          >
            Vehicle register
          </SectionTitle>
          <div className="scrollbar-slim max-h-[560px] space-y-1.5 overflow-y-auto pr-1">
            {rows.map((v) => (
              <button
                key={v.id}
                onClick={() => setActiveId(v.id)}
                className={`w-full rounded-sm border px-3 py-2.5 text-left transition-colors ${activeId === v.id ? "border-primary/60 bg-primary/10" : "border-border bg-surface hover:border-primary/40"}`}
              >
                <div className="flex items-center gap-2">
                  <Truck className="size-3.5" style={{ color: statusTone[v.status] }} />
                  <span className="font-mono text-xs">{v.plate}</span>
                  <span className="ml-auto font-mono text-[10px] uppercase tracking-widest" style={{ color: statusTone[v.status] }}>
                    {v.status}
                  </span>
                </div>
                <div className="text-muted-foreground mt-1 font-mono text-[10px]">
                  {v.carrier} · {ZONE_BY_ID[v.zoneId]?.name} · dwell {v.dwellMin}m · seal {v.seal}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="panel p-4">
          <SectionTitle>Vehicle detail</SectionTitle>
          <div className="font-display text-base">{active.plate}</div>
          <div className="text-muted-foreground mt-0.5 font-mono text-[11px] uppercase tracking-widest">{active.type}</div>
          <dl className="mt-3 space-y-2 text-xs">
            {[
              ["Carrier", active.carrier],
              ["Driver", active.driver],
              ["Entered", active.entered],
              ["Dwell", `${active.dwellMin} min`],
              ["Seal", active.seal],
              ["Location", ZONE_BY_ID[active.zoneId]?.name ?? active.zoneId],
              ["Purpose", active.purpose],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3 border-b border-border pb-1.5">
                <dt className="label-xs w-24 shrink-0">{k}</dt>
                <dd className="flex-1">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 space-y-2">
            <Button
              size="sm"
              className="w-full"
              onClick={() => {
                selectZone(active.zoneId);
                pushLog({ actor: "Security Director", message: `Located ${active.plate} on the twin at ${ZONE_BY_ID[active.zoneId]?.name}.`, tone: "info" });
              }}
            >
              Locate on digital twin
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={() => pushLog({ actor: "Dock Control", message: `${active.plate} reassigned to Dock 5 — seal re-verification requested.`, tone: "warn" })}
            >
              Reassign dock & re-verify seal
            </Button>
            <Button size="sm" variant="outline" className="w-full" onClick={() => askCopilot(`Is ${active.plate} a security risk?`)}>
              Ask AI about this vehicle
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

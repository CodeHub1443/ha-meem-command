import { createFileRoute } from "@tanstack/react-router";
import { HardHat, ShieldAlert } from "lucide-react";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { SectionTitle, SevTag, StateTag } from "@/components/hameem/bits";
import { Button } from "@/components/ui/button";
import { SAFETY_SIGNALS, INTRUSIONS, ZONE_BY_ID, complianceLabel, complianceColor } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";

export const Route = createFileRoute("/safety")({
  head: () => ({
    meta: [
      { title: "Worker Safety & Intrusion — Ha-Meem OS" },
      { name: "description", content: "Worker safety monitoring and perimeter intrusion alerts for Ha-Meem Factory 3: PPE adherence, aisle clearance, heat stress, fence sensors and ANPR anomalies." },
      { property: "og:title", content: "Worker Safety & Intrusion — Ha-Meem OS" },
      { property: "og:description", content: "Live safety signals and perimeter intrusion intelligence across the Ha-Meem estate." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <Shell>
      <SafetyPage />
    </Shell>
  ),
});

function SafetyPage() {
  const { selectZone, pushLog, askCopilot } = useHameem();
  const openIntrusions = INTRUSIONS.filter((i) => i.status === "open" || i.status === "verified");

  return (
    <>
      <PageHeader title="Worker Safety & Intrusion" subtitle={`${SAFETY_SIGNALS.length} live safety signals · ${openIntrusions.length} active perimeter alerts`} />

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-4">
          <SectionTitle right={<HardHat className="size-4 text-muted-foreground" />}>Worker safety monitoring</SectionTitle>
          <div className="space-y-2">
            {SAFETY_SIGNALS.map((s) => {
              const pct = Math.max(6, Math.min(100, (s.value / Math.max(s.target, s.value)) * 100));
              return (
                <button
                  key={s.id}
                  onClick={() => selectZone(s.zoneId)}
                  className="w-full rounded-sm border border-border bg-surface px-3 py-2.5 text-left transition-colors hover:border-primary/40"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex-1 truncate text-xs">{s.label}</span>
                    <StateTag state={s.state} label={complianceLabel[s.state].split(" ")[0]} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: complianceColor[s.state] }} />
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {s.value}
                      {s.unit === "%" ? "%" : ` ${s.unit}`} · target {s.target}
                      {s.unit === "%" ? "%" : ""}
                    </span>
                  </div>
                  <div className="text-muted-foreground mt-1 font-mono text-[10px] uppercase tracking-widest">
                    {ZONE_BY_ID[s.zoneId]?.name} · trend {s.trend}
                  </div>
                </button>
              );
            })}
          </div>
          <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => askCopilot("Where is worker safety degrading today?")}>
            Ask AI for a safety briefing
          </Button>
        </div>

        <div className="panel p-4">
          <SectionTitle right={<ShieldAlert className="size-4 text-muted-foreground" />}>Intrusion & perimeter alerts</SectionTitle>
          <div className="space-y-2">
            {INTRUSIONS.map((a) => (
              <div key={a.id} className="rounded-sm border border-border bg-surface px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <SevTag severity={a.severity} />
                  <span className="flex-1 truncate text-xs">{a.label}</span>
                  <span className="font-mono text-[10px] text-muted-foreground">{a.time}</span>
                </div>
                <div className="text-muted-foreground mt-1 font-mono text-[10px] uppercase tracking-widest">
                  {a.id} · {a.sector} · {a.method} · {a.status}
                </div>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => selectZone(a.zoneId)}>
                    Show on twin
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => pushLog({ actor: "Security Director", message: `${a.id} — patrol dispatched to ${a.sector}.`, tone: "warn" })}
                  >
                    Dispatch patrol
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { FactoryTwin } from "@/components/hameem/FactoryTwin";
import { SectionTitle, StateTag } from "@/components/hameem/bits";
import { ZONES, complianceLabel } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";

export const Route = createFileRoute("/twin")({
  head: () => ({
    meta: [
      { title: "Digital Twin — Ha-Meem OS" },
      { name: "description", content: "Interactive isometric digital twin of Ha-Meem Factory 3 with AI incident markers, camera layer and live compliance heatmap." },
      { property: "og:title", content: "Digital Twin — Ha-Meem OS" },
      { property: "og:description", content: "Explore every zone of Ha-Meem Factory 3 with live AI detections and compliance overlays." },
    ],
  }),
  component: () => (
    <Shell>
      <TwinPage />
    </Shell>
  ),
});

function TwinPage() {
  const { selectZone, selectedZoneId, incidents } = useHameem();
  return (
    <>
      <PageHeader title="Digital Twin" subtitle="Factory 3 · 18 monitored zones" />
      <div className="grid gap-4 xl:grid-cols-[1fr_290px]">
        <FactoryTwin />
        <div className="panel p-4">
          <SectionTitle>Zone register</SectionTitle>
          <div className="scrollbar-slim max-h-[520px] space-y-1.5 overflow-y-auto pr-1">
            {ZONES.map((z) => (
              <button
                key={z.id}
                onClick={() => selectZone(z.id)}
                className={`w-full rounded-sm border px-2.5 py-2 text-left text-xs transition-colors ${selectedZoneId === z.id ? "border-primary/60 bg-primary/10" : "border-border bg-surface hover:border-primary/40"}`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex-1 truncate">{z.name}</span>
                  <StateTag state={z.compliance} label={complianceLabel[z.compliance].split(" ")[0]} />
                </div>
                <div className="text-muted-foreground mt-1 font-mono text-[10px]">
                  {z.headcount} people · {z.cameras} cams · {incidents.filter((i) => i.zoneId === z.id && i.status !== "resolved").length} events
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

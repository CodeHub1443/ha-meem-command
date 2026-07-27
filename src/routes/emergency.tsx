import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { Metric, SectionTitle } from "@/components/hameem/bits";
import { ASSEMBLY_POINTS, CAMERAS, RESPONDERS, ZONES, ZONE_BY_ID } from "@/lib/hameem/data";
import { iso, isoPath } from "@/lib/hameem/iso";
import { useHameem } from "@/lib/hameem/store";
import { Button } from "@/components/ui/button";
import { HeartPulse, Flame, Shield, Footprints } from "lucide-react";

export const Route = createFileRoute("/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Console — Ha-Meem OS" },
      { name: "description", content: "One-click emergency mode for Ha-Meem Factory 3: evacuation routes, assembly points, live response teams, fire equipment and critical cameras." },
      { property: "og:title", content: "Emergency Console — Ha-Meem OS" },
      { property: "og:description", content: "Evacuation routes, response teams and assembly points in a single command surface." },
    ],
  }),
  component: () => (
    <Shell>
      <EmergencyPage />
    </Shell>
  ),
});

const roleIcon = { guard: Shield, fire: Flame, medical: HeartPulse, patrol: Footprints } as const;
const roleColor = { guard: "var(--signal)", fire: "var(--alert)", medical: "var(--ok)", patrol: "var(--warn)" } as const;

function SecurityMap() {
  const { openCamera, pushLog } = useHameem();
  return (
    <div className="panel relative overflow-hidden">
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative border-b border-border px-5 py-3">
        <div className="label-xs">Security map · live positions</div>
        <div className="font-display text-lg">Response Assets & Evacuation Routes</div>
      </div>
      <svg viewBox="0 0 1200 760" className="relative h-[480px] w-full">
        <polygon points={isoPath([iso(-16, -12), iso(23, -12), iso(23, 15), iso(-16, 15)])} fill="oklch(0.18 0.006 260)" stroke="var(--grid-line)" />
        {ZONES.map((z) => (
          <polygon
            key={z.id}
            points={isoPath([iso(z.x, z.y), iso(z.x + z.w, z.y), iso(z.x + z.w, z.y + z.h), iso(z.x, z.y + z.h)])}
            fill="oklch(0.235 0.008 260)"
            stroke="oklch(0.33 0.01 260)"
          />
        ))}
        {/* evacuation routes */}
        {[
          [iso(0, 3), iso(-10, 3), iso(-11, 6)],
          [iso(11, 10), iso(-4, 12), iso(-11, 7)],
          [iso(17, 0), iso(18, 10), iso(18, 11)],
        ].map((route, i) => (
          <polyline
            key={i}
            points={isoPath(route)}
            fill="none"
            stroke="var(--ok)"
            strokeWidth={2.5}
            strokeDasharray="8 6"
            opacity={0.85}
          >
            <animate attributeName="stroke-dashoffset" from="28" to="0" dur="1.2s" repeatCount="indefinite" />
          </polyline>
        ))}
        {ASSEMBLY_POINTS.map((a) => {
          const z = ZONE_BY_ID[a.zoneId];
          const [x, y] = iso(z.x + z.w / 2, z.y + z.h / 2);
          return (
            <g key={a.id}>
              <circle cx={x} cy={y} r={16} fill="color-mix(in oklab, var(--ok) 20%, transparent)" stroke="var(--ok)" />
              <text x={x} y={y + 3} textAnchor="middle" fontSize={9} className="font-mono" fill="var(--ok)">{a.id}</text>
              <title>{`${a.name} · capacity ${a.capacity}`}</title>
            </g>
          );
        })}
        {RESPONDERS.map((r, i) => {
          const z = ZONE_BY_ID[r.zoneId];
          const [x, y] = iso(z.x + 0.8 + (i % 3), z.y + 0.8 + ((i * 2) % 3));
          const col = roleColor[r.role];
          return (
            <g key={r.id} className="cursor-pointer" onClick={() => { pushLog({ actor: "Command", message: `Radio opened with ${r.name} (${r.team}).`, tone: "info" }); toast.success(`Radio channel open · ${r.name}`); }}>
              <circle cx={x} cy={y} r={6.5} fill="oklch(0.18 0.006 260)" stroke={col} strokeWidth={1.6} />
              <circle cx={x} cy={y} r={2.4} fill={col} />
              <title>{`${r.name} · ${r.team} · ${r.status}`}</title>
            </g>
          );
        })}
        {CAMERAS.filter((c) => ["CAM-DK-207", "CAM-CH-041", "CAM-BL-012", "CAM-GT-002"].includes(c.id)).map((c) => {
          const z = ZONE_BY_ID[c.zoneId];
          const [x, y] = iso(z.x + z.w - 0.6, z.y + 0.6);
          return (
            <g key={c.id} className="cursor-pointer" onClick={() => openCamera(c.id)}>
              <rect x={x - 5} y={y - 5} width={10} height={10} fill="none" stroke="var(--critical)" strokeWidth={1.4} />
              <title>{`Critical camera ${c.id}`}</title>
            </g>
          );
        })}
      </svg>
      <div className="relative flex flex-wrap gap-4 border-t border-border px-5 py-2.5 text-[11px] text-muted-foreground">
        <Legend color="var(--ok)" label="Evacuation route / assembly point" />
        <Legend color="var(--signal)" label="Security guard" />
        <Legend color="var(--alert)" label="Fire squad" />
        <Legend color="var(--warn)" label="Patrol" />
        <Legend color="var(--critical)" label="Critical camera" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function EmergencyPage() {
  const { emergency, setEmergency, pushLog } = useHameem();
  return (
    <>
      <PageHeader
        title="Emergency Console"
        subtitle="Evacuation · response teams · assembly points"
        right={
          <Button size="sm" variant={emergency ? "outline" : "destructive"} onClick={() => setEmergency(!emergency)}>
            {emergency ? "Stand down emergency" : "Activate emergency mode"}
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-5">
        <Metric label="Personnel on site" value="3,180" hint="Headcount from biometric gate" />
        <Metric label="Assembly capacity" value="3,900" tone="ok" />
        <Metric label="Response teams" value={RESPONDERS.length} hint="2 fire · 2 medical" />
        <Metric label="Exits clear" value="21 / 22" tone="critical" hint="Exit D-2 obstructed" />
        <Metric label="Drill clearance" value="4m 12s" hint="Last drill 04 Jun" tone="ok" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <SecurityMap />
        <div className="space-y-4">
          <div className="panel p-4">
            <SectionTitle>Response teams</SectionTitle>
            <div className="space-y-1.5">
              {RESPONDERS.map((r) => {
                const Icon = roleIcon[r.role];
                return (
                  <div key={r.id} className="flex items-center gap-2.5 rounded-sm border border-border bg-surface px-2.5 py-2 text-xs">
                    <Icon className="size-3.5" style={{ color: roleColor[r.role] }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate">{r.name}</div>
                      <div className="text-muted-foreground truncate text-[10px]">{ZONE_BY_ID[r.zoneId]?.name} · {r.team}</div>
                    </div>
                    <button
                      onClick={() => { pushLog({ actor: "Command", message: `${r.name} tasked to muster point.`, tone: "info" }); toast.success(`${r.name} tasked`); }}
                      className="rounded-sm border border-primary/40 px-2 py-1 text-[10px] text-primary hover:bg-primary/15"
                    >
                      Task
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="panel p-4">
            <SectionTitle>Assembly points</SectionTitle>
            {ASSEMBLY_POINTS.map((a) => (
              <div key={a.id} className="mb-1.5 flex items-center justify-between rounded-sm border border-border bg-surface px-2.5 py-2 text-xs">
                <span>{a.name}</span>
                <span className="font-mono text-muted-foreground">{a.capacity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

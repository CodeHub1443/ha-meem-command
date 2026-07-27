import { useMemo, useState } from "react";
import { AlertTriangle, Camera as CameraIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { iso, isoPath } from "@/lib/hameem/iso";
import {
  CAMERAS,
  ZONES,
  ZONE_BY_ID,
  complianceColor,
  complianceLabel,
  severityColor,
  type Zone,
} from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";
import { Button } from "@/components/ui/button";
import { SevTag, StateTag } from "./bits";

function zoneFaces(z: Zone) {
  const top = [iso(z.x, z.y, z.z), iso(z.x + z.w, z.y, z.z), iso(z.x + z.w, z.y + z.h, z.z), iso(z.x, z.y + z.h, z.z)];
  const right = [iso(z.x + z.w, z.y, z.z), iso(z.x + z.w, z.y + z.h, z.z), iso(z.x + z.w, z.y + z.h, 0), iso(z.x + z.w, z.y, 0)];
  const left = [iso(z.x, z.y + z.h, z.z), iso(z.x + z.w, z.y + z.h, z.z), iso(z.x + z.w, z.y + z.h, 0), iso(z.x, z.y + z.h, 0)];
  return { top, right, left };
}

const cameraSpot = (i: number, z: Zone) => iso(z.x + ((i * 2.3) % Math.max(z.w - 1, 1)) + 0.5, z.y + ((i * 1.7) % Math.max(z.h - 1, 1)) + 0.5, z.z + 0.6);

export function FactoryTwin({ compact = false }: { compact?: boolean }) {
  const {
    incidents,
    selectIncident,
    selectedZoneId,
    selectZone,
    heatmap,
    toggleHeatmap,
    showCameras,
    toggleCameras,
    emergency,
    openCamera,
    askCopilot,
  } = useHameem();
  const [hover, setHover] = useState<string | null>(null);

  const ordered = useMemo(() => [...ZONES].sort((a, b) => a.x + a.y - (b.x + b.y)), []);
  const liveIncidents = incidents.filter((i) => i.status !== "resolved");
  const zone = selectedZoneId ? ZONE_BY_ID[selectedZoneId] : null;
  const zoneCams = zone ? CAMERAS.filter((c) => c.zoneId === zone.id) : [];

  return (
    <div className="panel relative overflow-hidden">
      <div className="grid-backdrop pointer-events-none absolute inset-0 opacity-40" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: emergency
            ? "radial-gradient(1100px 520px at 50% 30%, color-mix(in oklab, var(--critical) 16%, transparent), transparent 70%)"
            : "radial-gradient(1100px 520px at 50% 25%, color-mix(in oklab, var(--signal) 12%, transparent), transparent 70%)",
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
        <div>
          <div className="label-xs">Digital Twin — Ha-Meem Factory 3, Ashulia</div>
          <div className="font-display text-lg">Live Operational Surface</div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant={heatmap ? "default" : "outline"} onClick={toggleHeatmap}>
            Compliance heatmap
          </Button>
          <Button size="sm" variant={showCameras ? "default" : "outline"} onClick={toggleCameras}>
            Camera layer
          </Button>
        </div>
      </div>

      <svg viewBox="0 0 1200 760" className={cn("relative w-full", compact ? "h-[420px]" : "h-[560px]")}>
        <defs>
          <linearGradient id="hm-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.30 0.01 260)" />
            <stop offset="100%" stopColor="oklch(0.24 0.008 260)" />
          </linearGradient>
        </defs>

        {/* ground plate */}
        <polygon
          points={isoPath([iso(-16, -12), iso(23, -12), iso(23, 15), iso(-16, 15)])}
          fill="oklch(0.185 0.006 260)"
          stroke="var(--grid-line)"
        />

        {ordered.map((z) => {
          const f = zoneFaces(z);
          const active = selectedZoneId === z.id || hover === z.id;
          const heat = complianceColor[z.compliance];
          const topFill = heatmap ? `color-mix(in oklab, ${heat} ${active ? 42 : 24}%, oklch(0.26 0.008 260))` : active ? "oklch(0.33 0.012 250)" : "url(#hm-top)";
          const [lx, ly] = iso(z.x + z.w / 2, z.y + z.h / 2, z.z);
          return (
            <g
              key={z.id}
              className="cursor-pointer"
              onMouseEnter={() => setHover(z.id)}
              onMouseLeave={() => setHover((h) => (h === z.id ? null : h))}
              onClick={() => selectZone(z.id)}
              style={{ transition: "opacity .2s" }}
            >
              <polygon points={isoPath(f.left)} fill="oklch(0.155 0.006 260)" stroke="oklch(0.12 0.005 260)" />
              <polygon points={isoPath(f.right)} fill="oklch(0.205 0.007 260)" stroke="oklch(0.13 0.005 260)" />
              <polygon
                points={isoPath(f.top)}
                fill={topFill}
                stroke={active ? "var(--signal)" : "oklch(0.36 0.01 260)"}
                strokeWidth={active ? 1.8 : 1}
              />
              <text x={lx} y={ly} textAnchor="middle" className="pointer-events-none font-mono" fontSize={10} letterSpacing={1.5} fill={active ? "var(--foreground)" : "oklch(0.72 0.01 260)"}>
                {z.short}
              </text>
            </g>
          );
        })}

        {/* camera layer */}
        {showCameras &&
          CAMERAS.map((c, i) => {
            const z = ZONE_BY_ID[c.zoneId];
            if (!z) return null;
            const [cx, cy] = cameraSpot(i, z);
            const col = c.status === "offline" ? "var(--critical)" : c.status === "degraded" ? "var(--warn)" : "var(--signal)";
            return (
              <g key={c.id} className="cursor-pointer" onClick={() => openCamera(c.id)}>
                <circle cx={cx} cy={cy} r={9} fill="transparent" />
                <circle cx={cx} cy={cy} r={2.6} fill={col} opacity={0.9} />
                <circle cx={cx} cy={cy} r={6} fill="none" stroke={col} strokeWidth={0.7} opacity={0.5} />
              </g>
            );
          })}

        {/* incident markers */}
        {liveIncidents.map((inc) => {
          const z = ZONE_BY_ID[inc.zoneId];
          if (!z) return null;
          const [mx, my] = iso(z.x + Math.min(inc.ox, z.w - 0.5), z.y + Math.min(inc.oy, z.h - 0.5), z.z + 1.4);
          const col = severityColor[inc.severity];
          return (
            <g key={inc.id} className="cursor-pointer" onClick={() => selectIncident(inc.id)}>
              <line x1={mx} y1={my} x2={mx} y2={my + 30} stroke={col} strokeWidth={1} opacity={0.5} />
              <circle cx={mx} cy={my} r={11} fill={col} opacity={0.16}>
                <animate attributeName="r" values="9;22;9" dur="2.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.35;0;0.35" dur="2.6s" repeatCount="indefinite" />
              </circle>
              <circle cx={mx} cy={my} r={8} fill="oklch(0.18 0.006 260)" stroke={col} strokeWidth={1.6} />
              <circle cx={mx} cy={my} r={3} fill={col} />
              <title>{`${inc.id} · ${inc.type}`}</title>
            </g>
          );
        })}
      </svg>

      {/* legend */}
      <div className="relative flex flex-wrap items-center gap-4 border-t border-border px-5 py-2.5">
        {(["compliant", "minor", "action", "critical"] as const).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span className="size-2 rounded-[2px]" style={{ backgroundColor: complianceColor[s] }} />
            <span className="text-muted-foreground text-[11px]">{complianceLabel[s]}</span>
          </div>
        ))}
        <div className="text-muted-foreground ml-auto flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
          <AlertTriangle className="size-3" style={{ color: "var(--alert)" }} />
          {liveIncidents.length} live AI events
        </div>
      </div>

      {/* floating zone card */}
      {zone ? (
        <div className="animate-rise panel-float absolute bottom-16 left-5 w-80 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="label-xs">Zone · {zone.short}</div>
              <div className="font-display text-base">{zone.name}</div>
            </div>
            <button onClick={() => selectZone(null)} className="text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <StateTag state={zone.compliance} label={complianceLabel[zone.compliance]} />
            <span className="font-mono text-xs text-muted-foreground">score {zone.score}</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{zone.note}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-sm bg-surface-2 py-2">
              <div className="font-display text-sm">{zone.headcount}</div>
              <div className="label-xs">People</div>
            </div>
            <div className="rounded-sm bg-surface-2 py-2">
              <div className="font-display text-sm">{zoneCams.length}</div>
              <div className="label-xs">Cameras</div>
            </div>
            <div className="rounded-sm bg-surface-2 py-2">
              <div className="font-display text-sm">{liveIncidents.filter((i) => i.zoneId === zone.id).length}</div>
              <div className="label-xs">Events</div>
            </div>
          </div>
          <div className="mt-3 space-y-1.5">
            {liveIncidents
              .filter((i) => i.zoneId === zone.id)
              .map((i) => (
                <button
                  key={i.id}
                  onClick={() => selectIncident(i.id)}
                  className="flex w-full items-center gap-2 rounded-sm border border-border bg-surface px-2 py-1.5 text-left text-xs hover:border-primary/50"
                >
                  <SevTag severity={i.severity} />
                  <span className="truncate">{i.type}</span>
                  <span className="text-muted-foreground ml-auto font-mono">{i.time}</span>
                </button>
              ))}
          </div>
          <div className="mt-3 flex gap-2">
            <Button size="sm" className="flex-1" onClick={() => zoneCams[0] && openCamera(zoneCams[0].id)}>
              <CameraIcon className="size-3.5" /> Open camera
            </Button>
            <Button size="sm" variant="outline" className="flex-1" onClick={() => askCopilot(`Is ${zone.name} safe?`)}>
              Ask AI
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

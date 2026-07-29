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

type P = readonly [number, number];

/** Built footprint per structure type — factories, warehouses and offices read differently. */
function footprint(z: Zone): P[] {
  const { x, y, w, h } = z;
  switch (z.shape) {
    case "l": {
      const cw = w * 0.42;
      const ch = h * 0.42;
      return [
        [x, y],
        [x + w, y],
        [x + w, y + h - ch],
        [x + w - cw, y + h - ch],
        [x + w - cw, y + h],
        [x, y + h],
      ];
    }
    case "chamfer": {
      const c = Math.min(w, h) * 0.34;
      return [
        [x + c, y],
        [x + w, y],
        [x + w, y + h - c],
        [x + w - c, y + h],
        [x, y + h],
        [x, y + c],
      ];
    }
    case "cyl": {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const n = 12;
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        return [cx + (w / 2) * Math.cos(a), cy + (h / 2) * Math.sin(a)] as P;
      });
    }
    default:
      return [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ];
  }
}

function sideFaces(z: Zone) {
  const fp = footprint(z);
  return fp
    .map((a, i) => {
      const b = fp[(i + 1) % fp.length];
      const along = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
      return {
        key: i,
        a,
        b,
        along,
        depth: (a[0] + a[1] + b[0] + b[1]) / 4,
        quad: [iso(a[0], a[1], z.z), iso(b[0], b[1], z.z), iso(b[0], b[1], 0), iso(a[0], a[1], 0)] as P[],
      };
    })
    .sort((p, q) => p.depth - q.depth);
}

/** Saw-tooth industrial roof ribs for production halls. */
function roofRibs(z: Zone) {
  const out: { top: P[]; front: P[] }[] = [];
  for (let i = 0.35; i < z.w - 1; i += 1.7) {
    const x0 = z.x + i;
    const x1 = x0 + 0.85;
    const y0 = z.y + 0.3;
    const y1 = z.y + z.h - 0.3;
    const t = z.z + 0.5;
    out.push({
      top: [iso(x0, y0, t), iso(x1, y0, t), iso(x1, y1, t), iso(x0, y1, t)],
      front: [iso(x0, y1, t), iso(x1, y1, t), iso(x1, y1, z.z), iso(x0, y1, z.z)],
    });
  }
  return out;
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
          const active = selectedZoneId === z.id || hover === z.id;
          const heat = complianceColor[z.compliance];
          const topFill = heatmap ? `color-mix(in oklab, ${heat} ${active ? 42 : 24}%, oklch(0.26 0.008 260))` : active ? "oklch(0.33 0.012 250)" : "url(#hm-top)";
          const top = footprint(z).map((p) => iso(p[0], p[1], z.z));
          const sides = sideFaces(z);
          const [lx, ly] = iso(z.x + z.w / 2, z.y + z.h / 2, z.z);
          const ribs = z.shape === "hall" ? roofRibs(z) : [];
          const isPad = z.shape === "pad";
          return (
            <g
              key={z.id}
              className="cursor-pointer"
              onMouseEnter={() => setHover(z.id)}
              onMouseLeave={() => setHover((h) => (h === z.id ? null : h))}
              onClick={() => selectZone(z.id)}
              style={{ transition: "opacity .2s" }}
            >
              {!isPad &&
                sides.map((s) => (
                  <g key={s.key}>
                    <polygon
                      points={isoPath(s.quad)}
                      fill={s.along ? "oklch(0.205 0.007 260)" : "oklch(0.155 0.006 260)"}
                      stroke="oklch(0.125 0.005 260)"
                      strokeWidth={0.8}
                    />
                    {/* storey banding on multi-level structures */}
                    {Array.from({ length: Math.max(z.floors - 1, 0) }, (_, fi) => {
                      const t = (z.z * (fi + 1)) / z.floors;
                      const [ax, ay] = iso(s.a[0], s.a[1], t);
                      const [bx, by] = iso(s.b[0], s.b[1], t);
                      return (
                        <line
                          key={fi}
                          x1={ax}
                          y1={ay}
                          x2={bx}
                          y2={by}
                          stroke={active ? "color-mix(in oklab, var(--signal) 45%, transparent)" : "oklch(0.30 0.01 260)"}
                          strokeWidth={0.7}
                          opacity={0.9}
                        />
                      );
                    })}
                  </g>
                ))}

              <polygon
                points={isoPath(top)}
                fill={topFill}
                stroke={active ? "var(--signal)" : "oklch(0.36 0.01 260)"}
                strokeWidth={active ? 1.8 : 1}
                strokeDasharray={isPad ? "4 3" : undefined}
              />

              {/* saw-tooth roof ribs on production halls */}
              {ribs.map((r, ri) => (
                <g key={ri}>
                  <polygon points={isoPath(r.front)} fill="oklch(0.20 0.007 260)" stroke="oklch(0.14 0.005 260)" strokeWidth={0.6} />
                  <polygon points={isoPath(r.top)} fill="oklch(0.30 0.01 255)" stroke="oklch(0.38 0.01 260)" strokeWidth={0.6} opacity={0.95} />
                </g>
              ))}

              {/* rooftop plant on tall blocks */}
              {z.floors > 1 && z.shape !== "hall" ? (
                <polygon
                  points={isoPath([
                    iso(z.x + 0.6, z.y + 0.6, z.z + 0.5),
                    iso(z.x + 2.2, z.y + 0.6, z.z + 0.5),
                    iso(z.x + 2.2, z.y + 1.8, z.z + 0.5),
                    iso(z.x + 0.6, z.y + 1.8, z.z + 0.5),
                  ])}
                  fill="oklch(0.28 0.01 260)"
                  stroke="oklch(0.38 0.01 260)"
                  strokeWidth={0.6}
                />
              ) : null}

              {/* tank banding on cylindrical vessels */}
              {z.shape === "cyl"
                ? [0.35, 0.7].map((frac) => {
                    const pts = footprint(z).map((p) => iso(p[0], p[1], z.z * frac));
                    return <polygon key={frac} points={isoPath(pts)} fill="none" stroke="oklch(0.34 0.01 260)" strokeWidth={0.6} opacity={0.7} />;
                  })
                : null}

              <text x={lx} y={ly} textAnchor="middle" className="pointer-events-none font-mono" fontSize={10} letterSpacing={1.5} fill={active ? "var(--foreground)" : "oklch(0.72 0.01 260)"}>
                {z.short}
              </text>
              {z.floors > 1 ? (
                <text x={lx} y={ly + 11} textAnchor="middle" className="pointer-events-none font-mono" fontSize={7} letterSpacing={1} fill="oklch(0.58 0.01 260)">
                  {z.floors}F
                </text>
              ) : null}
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

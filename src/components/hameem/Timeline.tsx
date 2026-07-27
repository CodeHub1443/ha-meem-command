import { useHameem } from "@/lib/hameem/store";
import { ZONE_BY_ID } from "@/lib/hameem/data";
import { SevDot } from "./bits";

export function IncidentTimeline({ limit }: { limit?: number }) {
  const { incidents, selectIncident } = useHameem();
  const items = [...incidents].sort((a, b) => a.time.localeCompare(b.time)).slice(0, limit ?? incidents.length);
  return (
    <ol className="relative space-y-1 pl-4">
      <span className="absolute left-[5px] top-2 bottom-2 w-px bg-border" />
      {items.map((i) => (
        <li key={i.id}>
          <button
            onClick={() => selectIncident(i.id)}
            className="group relative flex w-full items-center gap-3 rounded-sm px-2 py-2 text-left transition-colors hover:bg-surface-2"
          >
            <span className="absolute -left-4 top-1/2 -translate-y-1/2">
              <SevDot severity={i.severity} />
            </span>
            <span className="text-muted-foreground w-11 shrink-0 font-mono text-xs">{i.time}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm">{i.type}</span>
              <span className="text-muted-foreground block truncate text-[11px]">{ZONE_BY_ID[i.zoneId]?.name}</span>
            </span>
            <span className="label-xs shrink-0">{i.status}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function ActivityLog() {
  const { log } = useHameem();
  const tone = { info: "var(--signal)", success: "var(--ok)", warn: "var(--warn)", critical: "var(--critical)" } as const;
  return (
    <div className="scrollbar-slim max-h-64 space-y-2 overflow-y-auto pr-1">
      {log.map((l) => (
        <div key={l.id} className="flex gap-2.5 text-xs">
          <span className="mt-1.5 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: tone[l.tone] }} />
          <div>
            <span className="text-muted-foreground font-mono">{l.time}</span> <span className="text-foreground">{l.message}</span>
            <div className="text-muted-foreground text-[11px]">{l.actor}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

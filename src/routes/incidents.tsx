import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { SevTag } from "@/components/hameem/bits";
import { useHameem } from "@/lib/hameem/store";
import { ZONE_BY_ID, type Severity } from "@/lib/hameem/data";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/incidents")({
  head: () => ({
    meta: [
      { title: "Incidents — Ha-Meem OS" },
      { name: "description", content: "Searchable register of AI-detected security and safety incidents across Ha-Meem Factory 3, with severity filters and one-click response actions." },
      { property: "og:title", content: "Incidents — Ha-Meem OS" },
      { property: "og:description", content: "Every AI detection, root cause and recommended action in one register." },
    ],
  }),
  component: () => (
    <Shell>
      <IncidentsPage />
    </Shell>
  ),
});

const PER = 8;

function IncidentsPage() {
  const { incidents, selectIncident, setIncidentStatus } = useHameem();
  const [q, setQ] = useState("");
  const [sev, setSev] = useState<Severity | "all">("all");
  const [status, setStatus] = useState<string>("all");
  const [page, setPage] = useState(0);

  const filtered = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (sev === "all" || i.severity === sev) &&
          (status === "all" || i.status === status) &&
          (q === "" ||
            `${i.id} ${i.type} ${i.cameraId} ${ZONE_BY_ID[i.zoneId]?.name}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [incidents, q, sev, status],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PER));
  const view = filtered.slice(page * PER, page * PER + PER);

  return (
    <>
      <PageHeader title="Incident Register" subtitle={`${filtered.length} of ${incidents.length} AI detections today`} />

      <div className="panel mb-3 flex flex-wrap items-center gap-2 p-3">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Search incident, camera or zone…"
          className="h-9 min-w-56 flex-1 rounded-sm border border-border bg-surface px-3 text-sm outline-none focus:border-primary/60"
        />
        {(["all", "critical", "high", "medium", "low"] as const).map((s) => (
          <button
            key={s}
            onClick={() => {
              setSev(s);
              setPage(0);
            }}
            className={`rounded-sm border px-2.5 py-1.5 text-[11px] uppercase tracking-wider ${sev === s ? "border-primary/60 bg-primary/15 text-primary" : "border-border bg-surface text-muted-foreground hover:text-foreground"}`}
          >
            {s}
          </button>
        ))}
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          className="h-9 rounded-sm border border-border bg-surface px-2 text-xs outline-none"
        >
          {["all", "open", "acknowledged", "dispatched", "resolved"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="panel overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              {["ID", "Incident", "Zone", "Camera", "Time", "Conf.", "Severity", "Status", ""].map((h) => (
                <th key={h} className="label-xs px-3 py-2.5 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((i) => (
              <tr key={i.id} className="cursor-pointer border-b border-border last:border-0 hover:bg-surface-2" onClick={() => selectIncident(i.id)}>
                <td className="px-3 py-2.5 font-mono text-xs">{i.id}</td>
                <td className="px-3 py-2.5">{i.type}</td>
                <td className="text-muted-foreground px-3 py-2.5 text-xs">{ZONE_BY_ID[i.zoneId]?.name}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{i.cameraId}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{i.time}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{Math.round(i.confidence * 100)}%</td>
                <td className="px-3 py-2.5"><SevTag severity={i.severity} /></td>
                <td className="label-xs px-3 py-2.5">{i.status}</td>
                <td className="px-3 py-2.5 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIncidentStatus(i.id, i.status === "resolved" ? "open" : "resolved");
                    }}
                  >
                    {i.status === "resolved" ? "Reopen" : "Close"}
                  </Button>
                </td>
              </tr>
            ))}
            {!view.length ? (
              <tr>
                <td colSpan={9} className="text-muted-foreground px-3 py-8 text-center text-sm">
                  No incidents match these filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        <div className="flex items-center justify-between border-t border-border px-3 py-2.5">
          <span className="label-xs">Page {page + 1} of {pages}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

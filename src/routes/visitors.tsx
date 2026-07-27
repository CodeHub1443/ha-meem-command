import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { Metric, SectionTitle } from "@/components/hameem/bits";
import { VISITORS, ZONE_BY_ID } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "Visitors — Ha-Meem OS" },
      { name: "description", content: "Visitor management for Ha-Meem Factory 3: escort status, buyer audit teams, badge lifecycle and overstay exceptions." },
      { property: "og:title", content: "Visitors — Ha-Meem OS" },
      { property: "og:description", content: "Track every visitor, host and escort exception across the factory." },
    ],
  }),
  component: () => (
    <Shell>
      <VisitorsPage />
    </Shell>
  ),
});

function VisitorsPage() {
  const { pushLog, selectIncident } = useHameem();
  const [q, setQ] = useState("");
  const list = VISITORS.filter((v) => `${v.name} ${v.company} ${v.host}`.toLowerCase().includes(q.toLowerCase()));
  const onSite = VISITORS.filter((v) => !v.checkOut).length;

  return (
    <>
      <PageHeader title="Visitor Management" subtitle="C-TPAT 6.1 · today" />
      <div className="mb-4 grid gap-3 md:grid-cols-4">
        <Metric label="Registered today" value="31" />
        <Metric label="On site now" value={onSite} tone="warn" />
        <Metric label="Escort exceptions" value="1" tone="alert" hint="V-2291 · 4 min gap" onClick={() => selectIncident("INC-4811")} />
        <Metric label="Overstays" value="0" tone="ok" />
      </div>

      <div className="panel p-4">
        <SectionTitle right={<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search visitor…" className="h-8 w-56 rounded-sm border border-border bg-surface px-2.5 text-xs outline-none focus:border-primary/60" />}>
          Visitor log
        </SectionTitle>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              {["Badge", "Visitor", "Company", "Purpose", "Host", "In", "Out", "Escort", ""].map((h) => (
                <th key={h} className="label-xs px-3 py-2 font-normal">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((v) => (
              <tr key={v.id} className="border-b border-border last:border-0 hover:bg-surface-2">
                <td className="px-3 py-2.5 font-mono text-xs">{v.id}</td>
                <td className="px-3 py-2.5">{v.name}</td>
                <td className="text-muted-foreground px-3 py-2.5 text-xs">{v.company}</td>
                <td className="text-muted-foreground px-3 py-2.5 text-xs">{v.purpose}</td>
                <td className="px-3 py-2.5 text-xs">{v.host}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{v.checkIn}</td>
                <td className="px-3 py-2.5 font-mono text-xs">{v.checkOut ?? "—"}</td>
                <td className="px-3 py-2.5">
                  <span
                    className="font-mono text-[10px] uppercase tracking-widest"
                    style={{ color: v.escort === "unescorted" ? "var(--critical)" : v.escort === "escorted" ? "var(--ok)" : "var(--muted-foreground)" }}
                  >
                    {v.escort}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      pushLog({ actor: "Security Director", message: `Escort assigned to ${v.name} (${v.id}) in ${ZONE_BY_ID[v.zone]?.name}.`, tone: "success" });
                      toast.success(`Escort assigned to ${v.name}`);
                    }}
                  >
                    Assign escort
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

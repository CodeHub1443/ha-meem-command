import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { FactoryTwin } from "@/components/hameem/FactoryTwin";
import { IncidentTimeline, ActivityLog } from "@/components/hameem/Timeline";
import { Metric, SectionTitle, StateTag } from "@/components/hameem/bits";
import { useHameem } from "@/lib/hameem/store";
import { CAMERAS, COMPLIANCE, HOURLY_EVENTS, WEEKLY_POSTURE, complianceLabel } from "@/lib/hameem/data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ha-Meem OS — Security & Compliance Intelligence Center" },
      { name: "description", content: "AI-powered security and compliance command center for Ha-Meem Group garment factories: digital twin, live incidents, compliance heatmap and emergency response." },
      { property: "og:title", content: "Ha-Meem OS — Security & Compliance Intelligence Center" },
      { property: "og:description", content: "AI-powered security and compliance command center for Ha-Meem Group garment factories: digital twin, live incidents, compliance heatmap and emergency response." },
    ],
  }),
  component: () => (
    <Shell>
      <Overview />
    </Shell>
  ),
});

function Overview() {
  const { incidents, selectIncident, askCopilot, openReport } = useHameem();
  const open = incidents.filter((i) => i.status !== "resolved");
  const critical = open.filter((i) => i.severity === "critical").length;
  const offline = CAMERAS.filter((c) => c.status !== "online").length;
  const posture = Math.round(COMPLIANCE.reduce((a, c) => a + c.score, 0) / COMPLIANCE.length);

  return (
    <>
      <PageHeader
        title="Command Overview"
        subtitle="Ha-Meem Group · Factory 3 · Live"
        right={
          <div className="flex gap-2">
            <button onClick={() => openReport("RPT-DAILY")} className="rounded-sm border border-border bg-surface px-3 py-1.5 text-xs hover:border-primary/50">
              Daily brief
            </button>
            <button onClick={() => askCopilot("Is Factory 3 safe?")} className="rounded-sm border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-primary hover:bg-primary/20">
              Ask Security AI
            </button>
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <Metric label="Security posture" value={`${posture}`} hint="−4 vs yesterday" tone={posture >= 85 ? "ok" : posture >= 75 ? "warn" : "alert"} />
        <Metric label="Critical events" value={critical} hint="Exit blocked · chemical spill" tone="critical" onClick={() => selectIncident("INC-4821")} />
        <Metric label="Open incidents" value={open.length} hint={`${incidents.length} detected today`} tone="warn" />
        <Metric label="Camera health" value={`${Math.round(((CAMERAS.length - offline) / CAMERAS.length) * 100)}%`} hint={`${offline} not healthy`} tone={offline ? "warn" : "ok"} />
        <Metric label="On site" value="3,180" hint="1,240 sewing · 7 visitors" />
      </div>

      <div className="mt-4 grid gap-4 2xl:grid-cols-[1.55fr_1fr]">
        <FactoryTwin />

        <div className="space-y-4">
          <div className="panel p-4">
            <SectionTitle right={<Link to="/incidents" className="text-[11px] text-primary hover:underline">All incidents →</Link>}>Incident timeline · today</SectionTitle>
            <IncidentTimeline limit={8} />
          </div>
          <div className="panel p-4">
            <SectionTitle>Command activity</SectionTitle>
            <ActivityLog />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="panel p-4">
          <SectionTitle>AI detections by hour</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={HOURLY_EVENTS}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="hour" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={24} />
              <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 }} cursor={{ fill: "var(--surface-3)" }} />
              <Bar dataKey="incidents" fill="var(--chart-1)" radius={[2, 2, 0, 0]} onClick={() => askCopilot("Show today's incidents.")} className="cursor-pointer" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-muted-foreground mt-1 text-[11px]">Click a bar to drill into that hour with Security AI.</p>
        </div>

        <div className="panel p-4">
          <SectionTitle>Posture trend · 7 days</SectionTitle>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={WEEKLY_POSTURE}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} width={28} />
              <Tooltip contentStyle={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 6, fontSize: 12 }} />
              <Area dataKey="score" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel p-4">
          <SectionTitle right={<Link to="/compliance" className="text-[11px] text-primary hover:underline">Open layer →</Link>}>Compliance layer</SectionTitle>
          <div className="space-y-1.5">
            {COMPLIANCE.slice(0, 6).map((c) => (
              <Link key={c.id} to="/compliance" className="flex items-center gap-2 rounded-sm border border-border bg-surface px-2.5 py-2 text-xs hover:border-primary/50">
                <span className="flex-1 truncate">{c.name}</span>
                <span className="font-mono">{c.score}</span>
                <StateTag state={c.state} label={complianceLabel[c.state].split(" ")[0]} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { Gauge, SectionTitle, StateTag } from "@/components/hameem/bits";
import { COMPLIANCE, complianceColor, complianceLabel } from "@/lib/hameem/data";
import { useHameem } from "@/lib/hameem/store";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

export const Route = createFileRoute("/compliance")({
  head: () => ({
    meta: [
      { title: "Compliance — Ha-Meem OS" },
      { name: "description", content: "Continuous compliance evaluation across fire safety, PPE, C-TPAT, chemical storage and social standards for Ha-Meem Group factories." },
      { property: "og:title", content: "Compliance — Ha-Meem OS" },
      { property: "og:description", content: "Live compliance posture across 11 categories with drill-down into every control check." },
    ],
  }),
  component: () => (
    <Shell>
      <CompliancePage />
    </Shell>
  ),
});

function CompliancePage() {
  const { openReport, askCopilot } = useHameem();
  const [active, setActive] = useState(COMPLIANCE[0].id);
  const cat = COMPLIANCE.find((c) => c.id === active)!;
  const overall = Math.round(COMPLIANCE.reduce((a, c) => a + c.score, 0) / COMPLIANCE.length);

  return (
    <>
      <PageHeader
        title="Compliance Layer"
        subtitle="11 categories · continuously evaluated by Security AI"
        right={<Button size="sm" onClick={() => openReport("RPT-WEEKLY")}>Generate compliance report</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <div className="panel flex items-center gap-4 p-4">
            <div className="relative">
              <Gauge score={overall} />
              <span className="absolute inset-0 grid place-items-center font-display text-2xl">{overall}</span>
            </div>
            <div>
              <div className="label-xs">Overall posture</div>
              <p className="text-muted-foreground mt-1 text-xs">Two categories in critical non-compliance require action today.</p>
            </div>
          </div>
          <div className="panel p-3">
            <SectionTitle>Categories</SectionTitle>
            <div className="space-y-1.5">
              {COMPLIANCE.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className={`w-full rounded-sm border px-2.5 py-2 text-left text-xs transition-colors ${active === c.id ? "border-primary/60 bg-primary/10" : "border-border bg-surface hover:border-primary/40"}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="flex-1 truncate">{c.name}</span>
                    <span className="font-mono">{c.score}</span>
                  </div>
                  <div className="mt-1.5 h-1 w-full rounded-full bg-surface-3">
                    <div className="h-1 rounded-full" style={{ width: `${c.score}%`, background: complianceColor[c.state] }} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="label-xs">{cat.standard}</div>
              <h2 className="font-display text-xl">{cat.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              <StateTag state={cat.state} label={complianceLabel[cat.state]} />
              <span className="font-display text-2xl" style={{ color: complianceColor[cat.state] }}>{cat.score}</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-sm border border-border bg-surface px-3 py-2">
              <div className="label-xs">Open findings</div>
              <div className="font-display text-lg">{cat.openFindings}</div>
            </div>
            <div className="rounded-sm border border-border bg-surface px-3 py-2">
              <div className="label-xs">Last audit</div>
              <div className="font-display text-lg">{cat.lastAudit}</div>
            </div>
            <div className="rounded-sm border border-border bg-surface px-3 py-2">
              <div className="label-xs">Checks passing</div>
              <div className="font-display text-lg">
                {cat.checks.filter((c) => c.pass).length}/{cat.checks.length}
              </div>
            </div>
          </div>

          <SectionTitle>Control checks</SectionTitle>
          <div className="space-y-2">
            {cat.checks.map((c) => (
              <div key={c.label} className="flex items-start gap-3 rounded-sm border border-border bg-surface px-3 py-2.5">
                <span
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full"
                  style={{ background: `color-mix(in oklab, ${c.pass ? "var(--ok)" : "var(--critical)"} 18%, transparent)` }}
                >
                  {c.pass ? <Check className="size-3" style={{ color: "var(--ok)" }} /> : <X className="size-3" style={{ color: "var(--critical)" }} />}
                </span>
                <div>
                  <div className="text-sm">{c.label}</div>
                  <div className="text-muted-foreground text-xs">{c.note}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => askCopilot(`Prepare audit summary for ${cat.name}`)}>Ask AI for remediation plan</Button>
            <Button size="sm" variant="outline" onClick={() => openReport("RPT-BUYER")}>Open buyer audit pack</Button>
          </div>
        </div>
      </div>
    </>
  );
}

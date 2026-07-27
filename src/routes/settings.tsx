import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { SectionTitle } from "@/components/hameem/bits";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useHameem } from "@/lib/hameem/store";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Ha-Meem OS" },
      { name: "description", content: "Configure AI detection thresholds, escalation policy and notification routing for the Ha-Meem security and compliance command center." },
      { property: "og:title", content: "Settings — Ha-Meem OS" },
      { property: "og:description", content: "Detection sensitivity, escalation rules and alert routing for Ha-Meem OS." },
    ],
  }),
  component: () => (
    <Shell>
      <SettingsPage />
    </Shell>
  ),
});

const DETECTORS = [
  "Unauthorized Person",
  "PPE Violation",
  "Worker Fall",
  "Fire & Smoke",
  "Restricted Area Access",
  "Crowd Formation",
  "Emergency Exit Blocked",
  "Forklift Safety",
  "Chemical Spill",
  "Tailgating",
  "Abandoned Object",
  "Fence Intrusion",
];

function SettingsPage() {
  const { heatmap, toggleHeatmap, showCameras, toggleCameras, pushLog } = useHameem();
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(DETECTORS.map((d) => [d, true])));
  const [threshold, setThreshold] = useState(75);

  return (
    <>
      <PageHeader title="Settings" subtitle="Detection policy · escalation · display" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="panel p-4">
          <SectionTitle>AI detectors</SectionTitle>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {DETECTORS.map((d) => (
              <label key={d} className="flex items-center justify-between rounded-sm border border-border bg-surface px-2.5 py-2 text-xs">
                {d}
                <Switch
                  checked={on[d]}
                  onCheckedChange={(v) => {
                    setOn((s) => ({ ...s, [d]: v }));
                    toast.success(`${d} detection ${v ? "enabled" : "disabled"}`);
                  }}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel p-4">
            <SectionTitle>Escalation policy</SectionTitle>
            <label className="text-xs">Minimum AI confidence to escalate · {threshold}%</label>
            <input type="range" min={50} max={99} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-2 w-full accent-[var(--primary)]" />
            <p className="text-muted-foreground mt-2 text-xs">
              Events below {threshold}% confidence stay in the review queue instead of paging the Security Director.
            </p>
            <Button
              size="sm"
              className="mt-3"
              onClick={() => {
                pushLog({ actor: "Security Director", message: `Escalation threshold set to ${threshold}% confidence.`, tone: "info" });
                toast.success("Escalation policy saved");
              }}
            >
              Save policy
            </Button>
          </div>

          <div className="panel p-4">
            <SectionTitle>Twin display</SectionTitle>
            <label className="mb-1.5 flex items-center justify-between rounded-sm border border-border bg-surface px-2.5 py-2 text-xs">
              Compliance heatmap overlay
              <Switch checked={heatmap} onCheckedChange={toggleHeatmap} />
            </label>
            <label className="flex items-center justify-between rounded-sm border border-border bg-surface px-2.5 py-2 text-xs">
              Camera layer
              <Switch checked={showCameras} onCheckedChange={toggleCameras} />
            </label>
          </div>
        </div>
      </div>
    </>
  );
}

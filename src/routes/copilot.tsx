import { createFileRoute } from "@tanstack/react-router";
import { Shell, PageHeader } from "@/components/hameem/Shell";
import { Copilot } from "@/components/hameem/Copilot";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "Security AI Copilot — Ha-Meem OS" },
      { name: "description", content: "Security AI is the operational advisor for Ha-Meem Group: query incidents, access control, PPE, cameras, compliance and emergency readiness." },
      { property: "og:title", content: "Security AI Copilot — Ha-Meem OS" },
      { property: "og:description", content: "An operational AI advisor that acts on the factory, not just answers questions." },
    ],
  }),
  component: () => (
    <Shell>
      <PageHeader title="Security AI" subtitle="Enterprise security advisor · full console" />
      <div className="max-w-3xl">
        <Copilot variant="page" />
      </div>
    </Shell>
  ),
});

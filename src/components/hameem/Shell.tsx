import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Box,
  Camera,
  FileText,
  Gauge,
  LayoutGrid,
  type LucideIcon,
  Radio,
  Settings,
  ShieldAlert,
  Sparkles,
  Siren,
  Truck,
  HardHat,
  Users,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HameemProvider, useHameem } from "@/lib/hameem/store";
import { useNow } from "@/lib/hameem/iso";
import { IncidentDialog } from "./IncidentDialog";
import { CameraDialog, ReportDialog } from "./Dialogs";
import { Copilot } from "./Copilot";
import { SevDot } from "./bits";

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Overview", icon: LayoutGrid },
  { to: "/twin", label: "Digital Twin", icon: Box },
  { to: "/incidents", label: "Incidents", icon: ShieldAlert },
  { to: "/cameras", label: "Live Cameras", icon: Camera },
  { to: "/safety", label: "Worker Safety", icon: HardHat },
  { to: "/vehicles", label: "Vehicle Tracking", icon: Truck },
  { to: "/compliance", label: "Compliance", icon: Gauge },
  { to: "/visitors", label: "Visitors", icon: Users },
  { to: "/emergency", label: "Emergency", icon: Siren },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/copilot", label: "AI Copilot", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <aside className="flex w-[220px] shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
        <div className="grid size-9 place-items-center rounded-sm border border-primary/40 bg-primary/10 font-display text-xs tracking-tight text-primary">
          HM
        </div>
        <div>
          <div className="font-display text-sm leading-tight">Ha-Meem OS</div>
          <div className="label-xs">Security & Compliance</div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-2">
        {NAV.map((n) => {
          const active = n.to === "/" ? path === "/" : path.startsWith(n.to);
          return (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm transition-colors",
                active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
              )}
            >
              <n.icon className={cn("size-4", active && "text-primary")} />
              {n.label}
              {active ? <span className="ml-auto h-4 w-0.5 rounded-full bg-primary" /> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border px-4 py-3">
        <div className="label-xs">Signed in</div>
        <div className="text-sm">A. Karim</div>
        <div className="text-muted-foreground text-[11px]">Security Director · Corporate</div>
      </div>
    </aside>
  );
}

function TopBar() {
  const { alerts, markAllRead, selectIncident, emergency, setEmergency, setCopilotOpen } = useHameem();
  const now = useNow();
  const unread = alerts.filter((a) => !a.read).length;
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-surface px-5">
      <div className="hidden md:block">
        <div className="label-xs">Factory 3 · Ashulia, Dhaka</div>
        <div className="font-display text-sm leading-tight">Security & Compliance Intelligence Center</div>
      </div>
      <div className="ml-auto flex items-center gap-3">
        <div className="text-muted-foreground hidden font-mono text-xs lg:block">
          {now ? now.toLocaleTimeString("en-GB") : "--:--:--"} BST
        </div>
        <button
          onClick={() => setCopilotOpen(true)}
          className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-primary transition-colors hover:bg-primary/20"
        >
          <Sparkles className="size-3.5" /> Ask Copilot
        </button>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button className="relative grid size-9 place-items-center rounded-sm border border-border bg-surface-2 hover:border-primary/50">
              <Bell className="size-4" />
              {unread ? (
                <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[var(--critical)] font-mono text-[9px] text-white">
                  {unread}
                </span>
              ) : null}
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 border-border bg-[var(--surface-2)] p-0">
            <div className="flex items-center justify-between border-b border-border px-3 py-2">
              <span className="label-xs">Smart alerts</span>
              <button onClick={markAllRead} className="text-[11px] text-primary hover:underline">
                Mark all read
              </button>
            </div>
            <div className="scrollbar-slim max-h-80 overflow-y-auto">
              {alerts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    selectIncident(a.incidentId);
                    setOpen(false);
                  }}
                  className={cn("flex w-full items-start gap-2.5 border-b border-border px-3 py-2.5 text-left hover:bg-surface-3", !a.read && "bg-primary/5")}
                >
                  <SevDot severity={a.severity} className="mt-1.5" />
                  <div className="min-w-0">
                    <div className="truncate text-sm">{a.title}</div>
                    <div className="text-muted-foreground truncate text-[11px]">{a.zone} · {a.time}</div>
                  </div>
                </button>
              ))}
              {!alerts.length ? <p className="text-muted-foreground px-3 py-6 text-center text-xs">No active alerts.</p> : null}
            </div>
          </PopoverContent>
        </Popover>
        <Button
          size="sm"
          variant={emergency ? "default" : "destructive"}
          onClick={() => setEmergency(!emergency)}
          className="gap-1.5"
        >
          <Radio className="size-3.5" />
          {emergency ? "Stand down" : "Emergency mode"}
        </Button>
      </div>
    </header>
  );
}

function CopilotLayer() {
  const { copilotOpen, setCopilotOpen } = useHameem();
  return (
    <>
      {copilotOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            aria-label="Close copilot"
            onClick={() => setCopilotOpen(false)}
            className="absolute inset-0 bg-background/50 backdrop-blur-md"
          />
          <aside className="animate-slide-in relative flex h-full w-full max-w-[420px] flex-col border-l border-border bg-sidebar shadow-2xl">
            <Copilot onClose={() => setCopilotOpen(false)} />
          </aside>
        </div>
      ) : null}
      {!copilotOpen ? (
        <button
          onClick={() => setCopilotOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full border border-primary/40 bg-surface-2/90 px-4 py-3 text-sm shadow-xl backdrop-blur transition-colors hover:border-primary hover:bg-surface-3"
        >
          <span className="relative grid size-6 place-items-center">
            <span className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
            <Sparkles className="relative size-4 text-primary" />
          </span>
          AI Copilot
        </button>
      ) : null}
    </>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { emergency } = useHameem();
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        {emergency ? (
          <div
            className="flex items-center gap-3 border-b px-5 py-2 text-sm"
            style={{ borderColor: "color-mix(in oklab, var(--critical) 45%, transparent)", background: "color-mix(in oklab, var(--critical) 16%, transparent)" }}
          >
            <Siren className="size-4 animate-pulse" style={{ color: "var(--critical)" }} />
            <span className="font-display">EMERGENCY MODE ACTIVE</span>
            <span className="text-muted-foreground">Evacuation routes broadcast · 3,180 personnel on site · assembly points live</span>
            <Link to="/emergency" className="ml-auto text-primary hover:underline">
              Open emergency console →
            </Link>
          </div>
        ) : null}
        <div className="scrollbar-slim min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
      </div>
      <CopilotLayer />
      <IncidentDialog />
      <CameraDialog />
      <ReportDialog />
      <Toaster position="bottom-right" />
    </div>
  );
}


export function Shell({ children }: { children: ReactNode }) {
  return (
    <HameemProvider>
      <Frame>{children}</Frame>
    </HameemProvider>
  );
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="label-xs">{subtitle}</div>
        <h1 className="font-display text-2xl">{title}</h1>
      </div>
      {right}
    </div>
  );
}

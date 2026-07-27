import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useHameem } from "@/lib/hameem/store";
import { CAMERAS, ZONE_BY_ID } from "@/lib/hameem/data";
import { SevTag } from "./bits";
import { toast } from "sonner";
import { Crosshair, FileText, Radio, ShieldCheck, UserSearch, Video } from "lucide-react";

export function EvidenceFrame({ label, boxed = true }: { label: string; boxed?: boolean }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-border bg-[oklch(0.13_0.005_260)]">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "repeating-linear-gradient(0deg, oklch(0.22 0.008 260) 0px, oklch(0.22 0.008 260) 1px, transparent 1px, transparent 4px), radial-gradient(120% 90% at 30% 20%, oklch(0.3 0.02 244 / 55%), transparent 60%)",
        }}
      />
      <div className="absolute inset-0" style={{ animation: "hm-sweep 4s linear infinite", background: "linear-gradient(90deg, transparent, oklch(0.7 0.1 244 / 12%), transparent)", width: "33%" }} />
      {boxed ? (
        <div className="absolute left-[38%] top-[28%] h-[46%] w-[30%] border-2" style={{ borderColor: "var(--alert)" }}>
          <span className="absolute -top-5 left-0 bg-[var(--alert)] px-1 font-mono text-[10px] text-black">AI TRACK</span>
        </div>
      ) : null}
      <div className="absolute bottom-2 left-2 font-mono text-[10px] tracking-widest text-foreground/80">{label}</div>
      <div className="absolute right-2 top-2 flex items-center gap-1.5 font-mono text-[10px] text-[var(--critical)]">
        <span className="size-1.5 animate-pulse rounded-full bg-[var(--critical)]" /> LIVE
      </div>
    </div>
  );
}

export function IncidentDialog() {
  const { incidents, selectedIncidentId, selectIncident, setIncidentStatus, openCamera, pushLog, openReport, askCopilot } = useHameem();
  const inc = incidents.find((i) => i.id === selectedIncidentId) ?? null;

  if (!inc) return null;
  const zone = ZONE_BY_ID[inc.zoneId];
  const cam = CAMERAS.find((c) => c.id === inc.cameraId);

  const act = (message: string, tone: "info" | "success" | "warn" | "critical" = "info") => {
    pushLog({ actor: "Security Director", message, tone });
    toast.success(message);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && selectIncident(null)}>
      <DialogContent className="max-w-3xl gap-0 border-border bg-[var(--surface-2)] p-0">
        <DialogTitle className="sr-only">{`${inc.id} ${inc.type}`}</DialogTitle>
        <div className="flex items-start gap-3 border-b border-border py-4 pl-6 pr-12">
          <div className="mt-1"><SevTag severity={inc.severity} /></div>
          <div>
            <div className="label-xs">{inc.id} · {zone?.name}</div>
            <h2 className="font-display text-xl">{inc.type}</h2>
          </div>
          <div className="ml-auto text-right">
            <div className="font-mono text-sm">{inc.time}</div>
            <div className="label-xs">{inc.status}</div>
          </div>
        </div>

        <div className="grid gap-5 px-6 py-5 md:grid-cols-[1.1fr_1fr]">
          <div className="space-y-3">
            <EvidenceFrame label={`${inc.cameraId} · ${inc.camera}`} />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <Field k="Camera" v={inc.camera} />
              <Field k="Camera ID" v={inc.cameraId} mono />
              <Field k="Location" v={zone?.name ?? ""} />
              <Field k="AI confidence" v={`${Math.round(inc.confidence * 100)}%`} mono />
              <Field k="Detected" v={`Today ${inc.time}`} mono />
              <Field k="Stream" v={cam?.resolution ?? "1080p"} mono />
            </div>
          </div>

          <div className="space-y-3">
            <Block title="Detail">{inc.detail}</Block>
            <Block title="AI root cause">{inc.rootCause}</Block>
            <Block title="Recommended action" accent>{inc.recommended}</Block>
            {inc.related.length ? (
              <div>
                <div className="label-xs mb-1.5">Related cameras</div>
                <div className="flex flex-wrap gap-1.5">
                  {inc.related.map((r) => (
                    <button key={r} onClick={() => openCamera(r)} className="rounded-sm border border-border bg-surface px-2 py-1 font-mono text-[11px] hover:border-primary/60">
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border px-6 py-4">
          <Button size="sm" onClick={() => { openCamera(inc.cameraId); }}>
            <Video className="size-3.5" /> View live feed
          </Button>
          <Button size="sm" variant="outline" onClick={() => act(`Person tracking started across ${inc.related.length + 1} cameras for ${inc.id}.`)}>
            <UserSearch className="size-3.5" /> Track person
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setIncidentStatus(inc.id, "dispatched", `Security team dispatched to ${zone?.name} for ${inc.id}.`); toast.success("Security dispatched"); }}>
            <Radio className="size-3.5" /> Dispatch security
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setIncidentStatus(inc.id, "acknowledged", `Supervisor notified for ${inc.id}.`); toast.success("Supervisor notified"); }}>
            <ShieldCheck className="size-3.5" /> Notify supervisor
          </Button>
          <Button size="sm" variant="outline" onClick={() => { openReport("RPT-INCIDENT"); selectIncident(null); }}>
            <FileText className="size-3.5" /> Generate report
          </Button>
          <Button size="sm" variant="outline" onClick={() => askCopilot(`Investigate ${inc.id} — ${inc.type}`)}>
            <Crosshair className="size-3.5" /> Start investigation
          </Button>
          <Button size="sm" variant="destructive" className="ml-auto" onClick={() => { setIncidentStatus(inc.id, "resolved", `${inc.id} closed by Security Director.`); selectIncident(null); toast.success(`${inc.id} closed`); }}>
            Close incident
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="rounded-sm border border-border bg-surface px-2.5 py-1.5">
      <div className="label-xs">{k}</div>
      <div className={mono ? "font-mono text-xs" : "text-xs"}>{v}</div>
    </div>
  );
}

function Block({ title, children, accent }: { title: string; children: React.ReactNode; accent?: boolean }) {
  return (
    <div
      className="rounded-sm border px-3 py-2.5"
      style={{
        borderColor: accent ? "color-mix(in oklab, var(--signal) 40%, transparent)" : "var(--border)",
        backgroundColor: accent ? "color-mix(in oklab, var(--signal) 10%, transparent)" : "var(--surface)",
      }}
    >
      <div className="label-xs mb-1">{title}</div>
      <p className="text-sm leading-relaxed">{children}</p>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHameem } from "@/lib/hameem/store";
import { CAMERAS, COMPLIANCE, INCIDENTS, ZONE_BY_ID } from "@/lib/hameem/data";
import { cn } from "@/lib/utils";

type Action = { label: string; run: () => void };
interface Msg {
  id: string;
  role: "ai" | "user";
  text: string;
  actions?: { label: string; kind: "incident" | "camera" | "report" | "dispatch"; arg: string }[];
  streaming?: boolean;
}

const SUGGESTIONS = [
  "Show today's incidents.",
  "Any unauthorized access?",
  "Generate today's compliance report.",
  "Show all PPE violations.",
  "Which cameras are offline?",
  "Show restricted area events.",
  "Is Factory 3 safe?",
  "Prepare audit summary.",
  "Show emergency readiness.",
];

function answer(q: string): Omit<Msg, "id" | "role"> {
  const s = q.toLowerCase();
  const open = INCIDENTS.filter((i) => i.status !== "resolved");

  if (s.includes("unauthor") || s.includes("access")) {
    const list = open.filter((i) => ["Unauthorized Person", "Tailgating", "Visitor Without Escort", "Server Room Door Held"].includes(i.type));
    return {
      text: `${list.length} access-control anomalies are open today. The highest priority is INC-4815 — an unidentified individual tracked for 70 seconds inside the Bonded Warehouse without an aisle badge read, followed by a tailgating event at Gate A during shift entry. Both feed the C-TPAT access-control finding.`,
      actions: [
        { label: "View INC-4815", kind: "incident", arg: "INC-4815" },
        { label: "Open Gate A camera", kind: "camera", arg: "CAM-GT-002" },
        { label: "Dispatch guard", kind: "dispatch", arg: "INC-4815" },
      ],
    };
  }
  if (s.includes("ppe")) {
    return {
      text: "PPE compliance is at 91%. One open violation: INC-4818 at Cutting Table 6, where three operators worked without cut-resistant gloves during a blade change. Cut-glove usage on the cutting floor is 92% against a 98% target — the only failing PPE check today.",
      actions: [
        { label: "View INC-4818", kind: "incident", arg: "INC-4818" },
        { label: "Open cutting camera", kind: "camera", arg: "CAM-CT-088" },
      ],
    };
  }
  if (s.includes("offline") || s.includes("camera")) {
    const off = CAMERAS.filter((c) => c.status !== "online");
    return {
      text: `${off.length} cameras are not fully healthy: ${off.map((c) => `${c.id} (${c.status})`).join(", ")}. The Finishing metal-detection camera has been down for 87 minutes on a PoE switch fault at IDF-4, creating a coverage gap on a buyer-audited control point.`,
      actions: [
        { label: "Open CAM-FN-131", kind: "camera", arg: "CAM-FN-131" },
        { label: "View INC-4812", kind: "incident", arg: "INC-4812" },
      ],
    };
  }
  if (s.includes("restricted")) {
    return {
      text: "Restricted-area control scores 87. Two events: an unresolved bonded-warehouse entry (INC-4815) and a server room door held open for 42 seconds during UPS maintenance (INC-4817). Chemical store access logging is complete.",
      actions: [
        { label: "View INC-4817", kind: "incident", arg: "INC-4817" },
        { label: "Open server room camera", kind: "camera", arg: "CAM-SR-001" },
      ],
    };
  }
  if (s.includes("compliance report") || s.includes("audit")) {
    return {
      text: "Compliance posture is 79/100 across 11 categories. Two categories are in critical non-compliance: Emergency Exit Compliance (64) and Chemical Storage (58). Buyer and social compliance remain strong at 93 and 95. I have prepared the pack with 142 indexed evidence clips.",
      actions: [
        { label: "Open buyer audit pack", kind: "report", arg: "RPT-BUYER" },
        { label: "Open weekly report", kind: "report", arg: "RPT-WEEKLY" },
      ],
    };
  }
  if (s.includes("safe") || s.includes("factory 3")) {
    return {
      text: "Factory 3 is operationally safe but not compliant. No life-safety event is active. Two critical items require action within the hour: emergency exit D-2 at the Loading Dock has been obstructed for 18 minutes, and a caustic spill is uncontained at the Chemical Storage decant station. Everything else is within tolerance.",
      actions: [
        { label: "View exit obstruction", kind: "incident", arg: "INC-4821" },
        { label: "View chemical spill", kind: "incident", arg: "INC-4820" },
        { label: "Dispatch guard", kind: "dispatch", arg: "INC-4821" },
      ],
    };
  }
  if (s.includes("emergency") || s.includes("readiness")) {
    return {
      text: "Emergency readiness is 82%. Fire pump pressure is 7.2 bar, all 418 extinguishers are in service date, and two fire squads plus a clinic team are available. The single blocker is exit D-2. Last full evacuation drill cleared 3,180 workers in 4m 12s.",
      actions: [
        { label: "View exit obstruction", kind: "incident", arg: "INC-4821" },
        { label: "Open fire safety report", kind: "report", arg: "RPT-FIRE" },
      ],
    };
  }
  if (s.startsWith("investigate")) {
    const id = q.match(/INC-\d+/)?.[0];
    const inc = INCIDENTS.find((i) => i.id === id);
    if (inc)
      return {
        text: `Investigation opened for ${inc.id}. Detected at ${inc.time} on ${inc.camera} with ${Math.round(inc.confidence * 100)}% confidence in ${ZONE_BY_ID[inc.zoneId]?.name}. Root cause assessment: ${inc.rootCause}. Recommended: ${inc.recommended}.`,
        actions: [
          { label: `Open ${inc.id}`, kind: "incident", arg: inc.id },
          { label: "Open camera", kind: "camera", arg: inc.cameraId },
          { label: "Dispatch guard", kind: "dispatch", arg: inc.id },
        ],
      };
  }
  if (s.includes("incident") || s.includes("today")) {
    return {
      text: `${INCIDENTS.length} AI events were detected today: 2 critical, 3 high, 6 medium, 3 low. ${open.length} remain open. Mean acknowledgement time is 3m 41s. The Loading Dock carries the highest severity-weighted risk score.`,
      actions: [
        { label: "View INC-4821", kind: "incident", arg: "INC-4821" },
        { label: "Open incident summary", kind: "report", arg: "RPT-INCIDENT" },
      ],
    };
  }
  const worst = COMPLIANCE.slice().sort((a, b) => a.score - b.score)[0];
  return {
    text: `I monitor 178 cameras across 18 zones of Factory 3. Right now the weakest control is ${worst.name} at ${worst.score}/100 under ${worst.standard}. Ask me about incidents, access control, PPE, cameras, compliance or emergency readiness.`,
    actions: [{ label: "Open daily brief", kind: "report", arg: "RPT-DAILY" }],
  };
}

const FAQ = [
  "Which compliance categories are failing right now?",
  "Any unauthorized access in the bonded warehouse?",
  "Show all PPE violations on the cutting floor.",
  "Are we buyer-audit ready this week?",
  "Which cameras are offline?",
  "Is Factory 3 safe right now?",
];

function CopilotIntro({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="space-y-5 px-1">
      <div className="grid grid-cols-2 gap-3">
        {/* Animated threat radar */}
        <div className="panel relative overflow-hidden p-3">
          <div className="label-xs mb-2">Live sweep</div>
          <svg viewBox="0 0 100 100" className="mx-auto h-24 w-24">
            <circle cx="50" cy="50" r="46" fill="none" stroke="var(--border)" />
            <circle cx="50" cy="50" r="30" fill="none" stroke="var(--border)" />
            <circle cx="50" cy="50" r="14" fill="none" stroke="var(--border)" />
            <g style={{ transformOrigin: "50px 50px", animation: "hm-radar 3.6s linear infinite" }}>
              <path d="M50 50 L96 50 A46 46 0 0 0 73 10 Z" fill="var(--primary)" opacity="0.22" />
              <line x1="50" y1="50" x2="96" y2="50" stroke="var(--primary)" strokeWidth="1" />
            </g>
            <circle cx="72" cy="34" r="2.4" fill="var(--critical)" className="animate-pulse" />
            <circle cx="34" cy="66" r="2.4" fill="var(--warn, var(--primary))" className="animate-pulse" />
          </svg>
          <div className="text-muted-foreground mt-1 text-center font-mono text-[10px]">178 CAMS · 18 ZONES</div>
        </div>

        {/* Animated compliance ring */}
        <div className="panel relative overflow-hidden p-3">
          <div className="label-xs mb-2">Posture</div>
          <svg viewBox="0 0 100 100" className="mx-auto h-24 w-24 -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border)" strokeWidth="8" />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="251"
              strokeDashoffset="53"
              style={{ animation: "hm-dash 1.4s ease-out both" }}
            />
          </svg>
          <div className="-mt-16 text-center font-display text-xl">79</div>
          <div className="text-muted-foreground mt-8 text-center font-mono text-[10px]">2 CRITICAL BREACHES</div>
        </div>
      </div>

      <div>
        <div className="label-xs mb-2">Frequently asked · Head of Security &amp; Compliance</div>
        <div className="space-y-1.5">
          {FAQ.map((q, idx) => (
            <button
              key={q}
              onClick={() => onPick(q)}
              style={{ animationDelay: `${idx * 60}ms` }}
              className="animate-rise flex w-full items-center gap-2 rounded-md border border-border bg-surface px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/50 hover:bg-surface-2"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-primary" />
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Copilot({ variant = "rail", onClose }: { variant?: "rail" | "page"; onClose?: () => void }) {
  const { selectIncident, openCamera, openReport, setIncidentStatus, copilotSeed, clearSeed, pushLog } = useHameem();
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: "m0",
      role: "ai",
      text: "Security AI online. Factory 3 posture is 79/100 with two critical compliance breaches open. I will escalate anything that threatens life safety or buyer certification.",
      actions: [{ label: "View INC-4821", kind: "incident", arg: "INC-4821" }],
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const started = msgs.some((m) => m.role === "user");

  const send = (q: string) => {
    if (!q.trim() || busy) return;
    const uid = `u-${Date.now()}`;
    setMsgs((m) => [...m, { id: uid, role: "user", text: q }]);
    setInput("");
    setBusy(true);
    const res = answer(q);
    const aid = `a-${Date.now()}`;
    setMsgs((m) => [...m, { id: aid, role: "ai", text: "", streaming: true }]);
    let i = 0;
    const step = () => {
      i += 3;
      setMsgs((m) => m.map((x) => (x.id === aid ? { ...x, text: res.text.slice(0, i) } : x)));
      if (i < res.text.length) setTimeout(step, 12);
      else {
        setMsgs((m) => m.map((x) => (x.id === aid ? { ...x, text: res.text, actions: res.actions, streaming: false } : x)));
        setBusy(false);
      }
    };
    setTimeout(step, 340);
  };

  useEffect(() => {
    if (copilotSeed) {
      send(copilotSeed);
      clearSeed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copilotSeed]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const runAction = (kind: string, arg: string): Action["run"] => () => {
    if (kind === "incident") selectIncident(arg);
    if (kind === "camera") openCamera(arg);
    if (kind === "report") openReport(arg);
    if (kind === "dispatch") {
      setIncidentStatus(arg, "dispatched", `Security AI dispatched the nearest guard team to ${arg}.`);
      pushLog({ actor: "Security AI", message: `Guard dispatch confirmed for ${arg}.`, tone: "success" });
    }
  };

  return (
    <div className={cn("flex flex-col", variant === "rail" ? "h-full" : "panel h-[70vh]")}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="grid size-7 place-items-center rounded-sm" style={{ background: "color-mix(in oklab, var(--signal) 20%, transparent)" }}>
          <Sparkles className="size-3.5 text-primary" />
        </span>
        <div>
          <div className="font-display text-sm leading-tight">Security AI</div>
          <div className="label-xs">Enterprise security advisor</div>
        </div>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-[var(--ok)]">
          <span className="size-1.5 animate-pulse rounded-full bg-[var(--ok)]" /> ACTIVE
        </span>
        {onClose ? (
          <button onClick={onClose} className="text-muted-foreground grid size-7 place-items-center rounded-sm hover:bg-surface-3 hover:text-foreground" aria-label="Close copilot">
            <X className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="scrollbar-slim flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {!started ? <CopilotIntro onPick={send} /> : null}
        {msgs.map((m) => (
          <div key={m.id} className={cn("animate-rise", m.role === "user" && "flex justify-end")}>

            {m.role === "user" ? (
              <div className="max-w-[85%] rounded-md rounded-br-sm bg-surface-3 px-3 py-2 text-sm">{m.text}</div>
            ) : (
              <div className="max-w-[95%]">
                <div className="rounded-md rounded-bl-sm border border-border bg-surface px-3 py-2.5 text-sm leading-relaxed">
                  {m.text}
                  {m.streaming ? <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-primary align-middle" /> : null}
                </div>
                {m.actions?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.actions.map((a) => (
                      <button
                        key={a.label}
                        onClick={runAction(a.kind, a.arg)}
                        className="rounded-sm border border-primary/40 bg-primary/10 px-2 py-1 text-[11px] text-primary transition-colors hover:bg-primary/20"
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="border-t border-border px-4 py-3">
        <div className="scrollbar-slim mb-2 flex gap-1.5 overflow-x-auto pb-1">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-muted-foreground hover:text-foreground shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] hover:border-primary/50"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={inputRef}
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Security AI…"
            className="h-9 flex-1 rounded-sm border border-border bg-surface px-3 text-sm outline-none focus:border-primary/60"
          />
          <Button type="submit" size="sm" disabled={busy}>
            <Send className="size-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}

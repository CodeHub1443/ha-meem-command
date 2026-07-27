import { cn } from "@/lib/utils";
import { severityColor, complianceColor, type ComplianceState, type Severity } from "@/lib/hameem/data";
import type { ReactNode } from "react";

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h3 className="label-xs">{children}</h3>
      {right}
    </div>
  );
}

export function SevDot({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn("inline-block size-2 shrink-0 rounded-full", className)}
      style={{ backgroundColor: severityColor[severity], boxShadow: `0 0 10px ${severityColor[severity]}` }}
    />
  );
}

export function SevTag({ severity }: { severity: Severity }) {
  return (
    <span
      className="rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
      style={{
        color: severityColor[severity],
        backgroundColor: `color-mix(in oklab, ${severityColor[severity]} 16%, transparent)`,
        border: `1px solid color-mix(in oklab, ${severityColor[severity]} 35%, transparent)`,
      }}
    >
      {severity}
    </span>
  );
}

export function StateTag({ state, label }: { state: ComplianceState; label?: string }) {
  return (
    <span
      className="rounded-sm px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest"
      style={{
        color: complianceColor[state],
        backgroundColor: `color-mix(in oklab, ${complianceColor[state]} 14%, transparent)`,
        border: `1px solid color-mix(in oklab, ${complianceColor[state]} 32%, transparent)`,
      }}
    >
      {label ?? state}
    </span>
  );
}

export function Metric({
  label,
  value,
  hint,
  tone = "default",
  onClick,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "default" | "ok" | "warn" | "alert" | "critical";
  onClick?: () => void;
}) {
  const toneVar =
    tone === "ok" ? "var(--ok)" : tone === "warn" ? "var(--warn)" : tone === "alert" ? "var(--alert)" : tone === "critical" ? "var(--critical)" : "var(--foreground)";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "panel group w-full px-4 py-3 text-left transition-colors",
        onClick && "hover:border-primary/50 hover:bg-surface-2 cursor-pointer",
      )}
    >
      <div className="label-xs">{label}</div>
      <div className="mt-1.5 font-display text-2xl leading-none" style={{ color: toneVar }}>
        {value}
      </div>
      {hint ? <div className="text-muted-foreground mt-1.5 text-xs">{hint}</div> : null}
    </button>
  );
}

export function Gauge({ score, size = 120 }: { score: number; size?: number }) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const color = score >= 90 ? "var(--ok)" : score >= 80 ? "var(--warn)" : score >= 70 ? "var(--alert)" : "var(--critical)";
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={7} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * score) / 100}
        style={{ transition: "stroke-dashoffset .8s ease" }}
      />
    </svg>
  );
}

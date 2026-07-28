import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { INCIDENTS, type Incident, type IncidentStatus, ZONE_BY_ID } from "./data";

export interface LogEntry {
  id: string;
  time: string;
  actor: string;
  message: string;
  tone: "info" | "success" | "warn" | "critical";
}

export interface AlertItem {
  id: string;
  incidentId: string;
  title: string;
  zone: string;
  time: string;
  severity: Incident["severity"];
  read: boolean;
}

interface Ctx {
  incidents: Incident[];
  selectedIncidentId: string | null;
  selectIncident: (id: string | null) => void;
  selectedZoneId: string | null;
  selectZone: (id: string | null) => void;
  activeCameraId: string | null;
  openCamera: (id: string | null) => void;
  heatmap: boolean;
  toggleHeatmap: () => void;
  showCameras: boolean;
  toggleCameras: () => void;
  emergency: boolean;
  setEmergency: (v: boolean) => void;
  log: LogEntry[];
  pushLog: (entry: Omit<LogEntry, "id" | "time">) => void;
  alerts: AlertItem[];
  markAlertRead: (id: string) => void;
  markAllRead: () => void;
  setIncidentStatus: (id: string, status: IncidentStatus, note?: string) => void;
  openReportId: string | null;
  openReport: (id: string | null) => void;
  copilotSeed: string | null;
  askCopilot: (q: string) => void;
  clearSeed: () => void;
  copilotOpen: boolean;
  setCopilotOpen: (v: boolean) => void;
}

const HameemCtx = createContext<Ctx | null>(null);

const clock = () =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export function HameemProvider({ children }: { children: ReactNode }) {
  const [incidents, setIncidents] = useState<Incident[]>(INCIDENTS);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [activeCameraId, setActiveCameraId] = useState<string | null>(null);
  const [heatmap, setHeatmap] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  const [emergency, setEmergencyState] = useState(false);
  const [openReportId, setOpenReportId] = useState<string | null>(null);
  const [copilotSeed, setCopilotSeed] = useState<string | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([
    { id: "L0", time: "11:46", actor: "Security AI", message: "Escalated INC-4821 — emergency exit obstruction exceeds 15 minutes.", tone: "critical" },
    { id: "L1", time: "11:33", actor: "Security AI", message: "Spill containment protocol suggested for Chemical Storage.", tone: "warn" },
    { id: "L2", time: "10:07", actor: "R. Das", message: "Truck DHK-METRO-TA-1147 reassigned to Dock 5.", tone: "info" },
  ]);
  const [alerts, setAlerts] = useState<AlertItem[]>(() =>
    INCIDENTS.filter((i) => i.status !== "resolved")
      .slice(0, 8)
      .map((i) => ({
        id: `A-${i.id}`,
        incidentId: i.id,
        title: i.type,
        zone: ZONE_BY_ID[i.zoneId]?.name ?? i.zoneId,
        time: i.time,
        severity: i.severity,
        read: false,
      })),
  );

  const pushLog = useCallback((entry: Omit<LogEntry, "id" | "time">) => {
    setLog((prev) => [{ ...entry, id: `L-${Math.random().toString(36).slice(2, 8)}`, time: clock() }, ...prev].slice(0, 60));
  }, []);

  const setIncidentStatus = useCallback(
    (id: string, status: IncidentStatus, note?: string) => {
      setIncidents((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      pushLog({
        actor: "Security Director",
        message: note ?? `${id} marked ${status}.`,
        tone: status === "resolved" ? "success" : "info",
      });
      if (status === "resolved") setAlerts((prev) => prev.filter((a) => a.incidentId !== id));
    },
    [pushLog],
  );

  const setEmergency = useCallback(
    (v: boolean) => {
      setEmergencyState(v);
      pushLog({
        actor: "Command",
        message: v ? "EMERGENCY MODE ACTIVATED — evacuation protocol broadcast to all zones." : "Emergency mode stood down. Normal operations resumed.",
        tone: v ? "critical" : "success",
      });
      if (v) toast.error("Emergency mode active", { description: "Evacuation routes and response teams are now live." });
      else toast.success("Emergency mode stood down");
    },
    [pushLog],
  );

  // Live AI detection feed — new events surface on the twin over time.
  useEffect(() => {
    if (emergency) return;
    const t = setInterval(() => {
      setAlerts((prev) => {
        const pool = INCIDENTS.filter((i) => !prev.some((a) => a.incidentId === i.id));
        if (!pool.length) return prev;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        return [
          { id: `A-${pick.id}-${Date.now()}`, incidentId: pick.id, title: pick.type, zone: ZONE_BY_ID[pick.zoneId]?.name ?? "", time: clock().slice(0, 5), severity: pick.severity, read: false },
          ...prev,
        ].slice(0, 12);
      });
    }, 22000);
    return () => clearInterval(t);
  }, [emergency]);

  const value = useMemo<Ctx>(
    () => ({
      incidents,
      selectedIncidentId,
      selectIncident: (id) => {
        setSelectedIncidentId(id);
        if (id) setAlerts((prev) => prev.map((a) => (a.incidentId === id ? { ...a, read: true } : a)));
      },
      selectedZoneId,
      selectZone: setSelectedZoneId,
      activeCameraId,
      openCamera: setActiveCameraId,
      heatmap,
      toggleHeatmap: () => setHeatmap((v) => !v),
      showCameras,
      toggleCameras: () => setShowCameras((v) => !v),
      emergency,
      setEmergency,
      log,
      pushLog,
      alerts,
      markAlertRead: (id) => setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a))),
      markAllRead: () => setAlerts((prev) => prev.map((a) => ({ ...a, read: true }))),
      setIncidentStatus,
      openReportId,
      openReport: setOpenReportId,
      copilotSeed,
      askCopilot: (q) => {
        setCopilotSeed(q);
        setCopilotOpen(true);
      },
      clearSeed: () => setCopilotSeed(null),
      copilotOpen,
      setCopilotOpen,
    }),
    [incidents, selectedIncidentId, selectedZoneId, activeCameraId, heatmap, showCameras, emergency, log, alerts, openReportId, copilotSeed, copilotOpen, pushLog, setIncidentStatus, setEmergency],
  );

  return <HameemCtx.Provider value={value}>{children}</HameemCtx.Provider>;
}

export function useHameem() {
  const ctx = useContext(HameemCtx);
  if (!ctx) throw new Error("useHameem must be used inside HameemProvider");
  return ctx;
}

export type Severity = "critical" | "high" | "medium" | "low";
export type ComplianceState = "compliant" | "minor" | "action" | "critical";

export type ZoneShape = "block" | "hall" | "l" | "chamfer" | "cyl" | "pad" | "corridor";

export interface Zone {
  id: string;
  name: string;
  short: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  compliance: ComplianceState;
  score: number;
  headcount: number;
  cameras: number;
  note: string;
  /** Built form of the structure on the twin. */
  shape: ZoneShape;
  /** Storeys — drives floor banding on facades. */
  floors: number;
}

/** Isometric factory footprint (grid units). */
export const ZONES: Zone[] = [
  { id: "gate", name: "Main Security Gate", short: "GATE", x: -13, y: -2, w: 4, h: 5, z: 1.6, shape: "chamfer", floors: 1, compliance: "minor", score: 88, headcount: 9, cameras: 6, note: "Tailgating risk during shift change" },
  { id: "parking", name: "Parking & Truck Yard", short: "YARD", x: -13, y: 4, w: 6, h: 6, z: 0.35, shape: "pad", floors: 1, compliance: "action", score: 74, headcount: 14, cameras: 8, note: "Two trucks exceeding dwell time" },
  { id: "visitor", name: "Visitor Entry & Screening", short: "VISIT", x: -13, y: -9, w: 4, h: 6, z: 3.6, shape: "block", floors: 3, compliance: "minor", score: 86, headcount: 6, cameras: 4, note: "1 visitor unescorted beyond lobby" },
  { id: "bonded", name: "Bonded Warehouse", short: "BOND", x: -7, y: -9, w: 7, h: 7, z: 3.6, shape: "l", floors: 2, compliance: "compliant", score: 96, headcount: 22, cameras: 12, note: "C-TPAT seal log complete" },
  { id: "inspection", name: "Fabric Inspection", short: "INSP", x: 1, y: -9, w: 6, h: 5, z: 2.4, shape: "hall", floors: 1, compliance: "compliant", score: 94, headcount: 38, cameras: 7, note: "4-point inspection running" },
  { id: "cutting", name: "Cutting Floor", short: "CUT", x: 8, y: -9, w: 7, h: 6, z: 2.6, shape: "hall", floors: 1, compliance: "minor", score: 89, headcount: 96, cameras: 10, note: "Cut-glove compliance 92%" },
  { id: "sewing", name: "Sewing Lines 1–24", short: "SEW", x: -7, y: -1, w: 14, h: 8, z: 5.4, shape: "l", floors: 4, compliance: "action", score: 78, headcount: 1240, cameras: 26, note: "Aisle obstruction on Line 14" },
  { id: "washing", name: "Washing Plant", short: "WASH", x: 8, y: -2, w: 7, h: 5, z: 2.8, shape: "hall", floors: 1, compliance: "minor", score: 84, headcount: 112, cameras: 9, note: "Wet floor signage missing bay 3" },
  { id: "finishing", name: "Finishing & QC", short: "FIN", x: -7, y: 8, w: 8, h: 5, z: 4.2, shape: "block", floors: 3, compliance: "compliant", score: 95, headcount: 210, cameras: 11, note: "Metal detection logs clean" },
  { id: "packing", name: "Packing Hall", short: "PACK", x: 2, y: 8, w: 6, h: 5, z: 2.6, shape: "hall", floors: 1, compliance: "compliant", score: 93, headcount: 168, cameras: 9, note: "Carton seal audit passed" },
  { id: "dock", name: "Loading Dock", short: "DOCK", x: 9, y: 8, w: 6, h: 5, z: 1.8, shape: "chamfer", floors: 1, compliance: "critical", score: 61, headcount: 26, cameras: 10, note: "Emergency exit D-2 blocked by pallets" },
  { id: "chemical", name: "Chemical Storage", short: "CHEM", x: 16, y: -2, w: 4, h: 5, z: 2.0, shape: "cyl", floors: 1, compliance: "critical", score: 58, headcount: 5, cameras: 6, note: "Spill detected near decant station" },
  { id: "boiler", name: "Boiler Room", short: "BOIL", x: 16, y: 4, w: 4, h: 4, z: 3.0, shape: "cyl", floors: 1, compliance: "action", score: 72, headcount: 4, cameras: 5, note: "Pressure log overdue by 3 hours" },
  { id: "generator", name: "Generator House", short: "GEN", x: 16, y: 9, w: 4, h: 4, z: 2.2, shape: "block", floors: 1, compliance: "compliant", score: 92, headcount: 3, cameras: 4, note: "Load test completed 06:10" },
  { id: "firepump", name: "Fire Pump & Hydrant", short: "FIRE", x: 16, y: -8, w: 4, h: 5, z: 2.4, shape: "cyl", floors: 1, compliance: "compliant", score: 97, headcount: 2, cameras: 3, note: "Jockey pump nominal, 7.2 bar" },
  { id: "server", name: "Server Room", short: "SRVR", x: 8, y: 4, w: 3, h: 3, z: 1.8, shape: "block", floors: 1, compliance: "minor", score: 90, headcount: 2, cameras: 4, note: "Door held open 42s at 10:41" },
  { id: "utility", name: "Utility & ETP", short: "UTIL", x: 12, y: 4, w: 3, h: 4, z: 1.6, shape: "chamfer", floors: 1, compliance: "compliant", score: 91, headcount: 8, cameras: 4, note: "ETP pH within limits" },
  { id: "exitn", name: "Emergency Exit Corridor", short: "EXIT", x: -7, y: -3, w: 14, h: 1, z: 0.5, shape: "corridor", floors: 1, compliance: "minor", score: 87, headcount: 0, cameras: 6, note: "Corridor clear, width 2.1m" },
];


export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<string, Zone>;

export type IncidentStatus = "open" | "acknowledged" | "dispatched" | "resolved";

export interface Incident {
  id: string;
  type: string;
  zoneId: string;
  camera: string;
  cameraId: string;
  time: string;
  confidence: number;
  severity: Severity;
  status: IncidentStatus;
  rootCause: string;
  related: string[];
  recommended: string;
  detail: string;
  ox: number;
  oy: number;
}

export const INCIDENTS: Incident[] = [
  { id: "INC-4821", type: "Emergency Exit Blocked", zoneId: "dock", camera: "Dock Bay 2 — Exit D-2", cameraId: "CAM-DK-207", time: "11:45", confidence: 0.97, severity: "critical", status: "open", rootCause: "Export cartons staged against fire exit during truck delay", related: ["CAM-DK-204", "CAM-YD-118"], recommended: "Dispatch dock supervisor to clear egress path within 10 minutes", detail: "Egress width reduced to 0.6 m against 1.5 m required by fire licence.", ox: 2, oy: 1 },
  { id: "INC-4820", type: "Chemical Spill", zoneId: "chemical", camera: "Chemical Decant Station", cameraId: "CAM-CH-041", time: "11:31", confidence: 0.91, severity: "critical", status: "open", rootCause: "Drum decanting without secondary containment tray", detail: "Approx. 6 L of caustic solution on floor; no bund overflow detected.", related: ["CAM-CH-042", "CAM-UT-303"], recommended: "Deploy spill kit team, isolate area, notify EHS manager", ox: 1, oy: 2 },
  { id: "INC-4819", type: "Smoke Detection", zoneId: "boiler", camera: "Boiler Feed Line", cameraId: "CAM-BL-012", time: "11:12", confidence: 0.83, severity: "high", status: "acknowledged", rootCause: "Steam plume misclassification risk — thermal cross-check pending", detail: "Visual smoke signature at feed pump; no heat rise on thermal sensor.", related: ["CAM-BL-013"], recommended: "Cross-verify with thermal camera before raising fire alarm", ox: 1, oy: 1 },
  { id: "INC-4818", type: "PPE Violation", zoneId: "cutting", camera: "Cutting Table 6", cameraId: "CAM-CT-088", time: "10:52", confidence: 0.94, severity: "medium", status: "open", rootCause: "Operator removed cut-resistant glove during blade change", detail: "3 operators without mesh gloves detected across 4 minutes.", related: ["CAM-CT-089"], recommended: "Notify floor supervisor, log toolbox-talk refresher", ox: 3, oy: 2 },
  { id: "INC-4817", type: "Server Room Door Held", zoneId: "server", camera: "Server Room Entry", cameraId: "CAM-SR-001", time: "10:41", confidence: 0.88, severity: "medium", status: "acknowledged", rootCause: "Access door propped during UPS maintenance", detail: "Door open 42 s; badge holder ID HM-0913 present.", related: [], recommended: "Confirm maintenance work order and close access exception", ox: 1, oy: 1 },
  { id: "INC-4816", type: "Truck Waiting Too Long", zoneId: "parking", camera: "Truck Yard North", cameraId: "CAM-YD-118", time: "10:05", confidence: 0.99, severity: "medium", status: "dispatched", rootCause: "Dock 3 congestion; two vehicles beyond 90-minute dwell threshold", detail: "DHK-METRO-TA-1147 waiting 112 min. Seal integrity unverified.", related: ["CAM-DK-207"], recommended: "Reassign to Dock 5 and verify container seals", ox: 2, oy: 3 },
  { id: "INC-4815", type: "Unauthorized Person", zoneId: "bonded", camera: "Bonded Aisle B", cameraId: "CAM-BW-055", time: "09:48", confidence: 0.86, severity: "high", status: "open", rootCause: "Individual without bonded-area clearance tracked for 70 s", detail: "Face match inconclusive; badge not read at aisle reader.", related: ["CAM-BW-054", "CAM-GT-002"], recommended: "Track person across cameras and intercept at Gate A", ox: 3, oy: 3 },
  { id: "INC-4814", type: "Aisle Obstruction", zoneId: "sewing", camera: "Sewing Line 14", cameraId: "CAM-SW-214", time: "09:33", confidence: 0.92, severity: "medium", status: "open", rootCause: "Trolley parked in evacuation aisle between lines 14 and 15", detail: "Aisle clearance 0.8 m; standard requires 1.2 m.", related: ["CAM-SW-215"], recommended: "Notify line chief and re-run housekeeping sweep", ox: 5, oy: 4 },
  { id: "INC-4813", type: "Worker Fall", zoneId: "washing", camera: "Wash Bay 3", cameraId: "CAM-WS-076", time: "09:18", confidence: 0.79, severity: "high", status: "resolved", rootCause: "Wet floor without signage after drum discharge", detail: "Operator recovered without injury; first-aid log signed.", related: [], recommended: "Add anti-slip mats and reinstate signage checklist", ox: 2, oy: 2 },
  { id: "INC-4812", type: "Camera Offline", zoneId: "finishing", camera: "Finishing Metal Detect", cameraId: "CAM-FN-131", time: "09:02", confidence: 1, severity: "medium", status: "dispatched", rootCause: "PoE switch port fault on IDF-4", detail: "Stream lost 09:02, 87 minutes of coverage gap.", related: ["CAM-FN-132"], recommended: "Raise IT ticket and enable adjacent camera overlap", ox: 4, oy: 2 },
  { id: "INC-4811", type: "Visitor Without Escort", zoneId: "visitor", camera: "Visitor Lobby", cameraId: "CAM-VS-021", time: "08:56", confidence: 0.9, severity: "medium", status: "acknowledged", rootCause: "Buyer representative moved past lobby line without host", detail: "Visitor badge V-2291 (Inditex audit team).", related: ["CAM-GT-002"], recommended: "Assign escort and update visitor SOP briefing", ox: 1, oy: 3 },
  { id: "INC-4810", type: "Tailgating", zoneId: "gate", camera: "Gate A Turnstile", cameraId: "CAM-GT-002", time: "08:32", confidence: 0.95, severity: "high", status: "open", rootCause: "Two persons passed on a single badge read during shift entry", detail: "Badge HM-11482 used; second person unidentified.", related: ["CAM-GT-003"], recommended: "Pull badge audit and brief gate team on anti-passback", ox: 1, oy: 2 },
  { id: "INC-4809", type: "Fence Intrusion", zoneId: "firepump", camera: "Perimeter East", cameraId: "CAM-PM-310", time: "07:41", confidence: 0.72, severity: "low", status: "resolved", rootCause: "Animal movement classified as intrusion", detail: "Patrol verified perimeter integrity at 07:52.", related: [], recommended: "Tune analytics threshold for small-object motion", ox: 1, oy: 2 },
  { id: "INC-4808", type: "Crowd Formation", zoneId: "packing", camera: "Packing Exit Lane", cameraId: "CAM-PK-160", time: "07:15", confidence: 0.81, severity: "low", status: "resolved", rootCause: "Queue build-up at shift-in biometric point", detail: "Peak density 3.1 persons/m² for 4 minutes.", related: [], recommended: "Add second biometric lane for morning shift", ox: 2, oy: 2 },
];

export interface Camera {
  id: string;
  name: string;
  zoneId: string;
  status: "online" | "offline" | "degraded";
  events24h: number;
  resolution: string;
  analytics: string[];
}

export const CAMERAS: Camera[] = [
  { id: "CAM-GT-002", name: "Gate A Turnstile", zoneId: "gate", status: "online", events24h: 14, resolution: "4K", analytics: ["Tailgating", "Face Match"] },
  { id: "CAM-GT-003", name: "Gate A Vehicle Lane", zoneId: "gate", status: "online", events24h: 6, resolution: "4K", analytics: ["ANPR", "Loitering"] },
  { id: "CAM-VS-021", name: "Visitor Lobby", zoneId: "visitor", status: "online", events24h: 9, resolution: "1080p", analytics: ["Escort Check"] },
  { id: "CAM-BW-054", name: "Bonded Aisle A", zoneId: "bonded", status: "online", events24h: 3, resolution: "4K", analytics: ["Restricted Area"] },
  { id: "CAM-BW-055", name: "Bonded Aisle B", zoneId: "bonded", status: "online", events24h: 5, resolution: "4K", analytics: ["Restricted Area", "Abandoned Object"] },
  { id: "CAM-CT-088", name: "Cutting Table 6", zoneId: "cutting", status: "online", events24h: 11, resolution: "1080p", analytics: ["PPE"] },
  { id: "CAM-CT-089", name: "Cutting Spreader", zoneId: "cutting", status: "degraded", events24h: 2, resolution: "1080p", analytics: ["PPE", "Fall"] },
  { id: "CAM-SW-214", name: "Sewing Line 14", zoneId: "sewing", status: "online", events24h: 8, resolution: "1080p", analytics: ["Obstruction", "Crowd"] },
  { id: "CAM-SW-215", name: "Sewing Line 15", zoneId: "sewing", status: "online", events24h: 4, resolution: "1080p", analytics: ["Obstruction"] },
  { id: "CAM-SW-228", name: "Sewing Aisle Central", zoneId: "sewing", status: "offline", events24h: 0, resolution: "1080p", analytics: ["Crowd"] },
  { id: "CAM-WS-076", name: "Wash Bay 3", zoneId: "washing", status: "online", events24h: 7, resolution: "1080p", analytics: ["Fall", "Wet Floor"] },
  { id: "CAM-FN-131", name: "Finishing Metal Detect", zoneId: "finishing", status: "offline", events24h: 0, resolution: "4K", analytics: ["Process Audit"] },
  { id: "CAM-FN-132", name: "Finishing Pack Line", zoneId: "finishing", status: "online", events24h: 2, resolution: "1080p", analytics: ["Process Audit"] },
  { id: "CAM-PK-160", name: "Packing Exit Lane", zoneId: "packing", status: "online", events24h: 6, resolution: "1080p", analytics: ["Crowd"] },
  { id: "CAM-DK-204", name: "Dock Bay 1", zoneId: "dock", status: "online", events24h: 10, resolution: "4K", analytics: ["Forklift", "Seal Check"] },
  { id: "CAM-DK-207", name: "Dock Bay 2 — Exit D-2", zoneId: "dock", status: "online", events24h: 13, resolution: "4K", analytics: ["Exit Blocked", "Forklift"] },
  { id: "CAM-YD-118", name: "Truck Yard North", zoneId: "parking", status: "online", events24h: 15, resolution: "4K", analytics: ["ANPR", "Dwell Time"] },
  { id: "CAM-CH-041", name: "Chemical Decant Station", zoneId: "chemical", status: "online", events24h: 4, resolution: "4K", analytics: ["Spill", "PPE"] },
  { id: "CAM-CH-042", name: "Chemical Store Aisle", zoneId: "chemical", status: "degraded", events24h: 1, resolution: "1080p", analytics: ["Restricted Area"] },
  { id: "CAM-BL-012", name: "Boiler Feed Line", zoneId: "boiler", status: "online", events24h: 5, resolution: "4K", analytics: ["Smoke", "Thermal"] },
  { id: "CAM-BL-013", name: "Boiler Control Panel", zoneId: "boiler", status: "online", events24h: 1, resolution: "1080p", analytics: ["Restricted Area"] },
  { id: "CAM-SR-001", name: "Server Room Entry", zoneId: "server", status: "online", events24h: 3, resolution: "1080p", analytics: ["Door Held", "Access"] },
  { id: "CAM-UT-303", name: "Utility / ETP Yard", zoneId: "utility", status: "online", events24h: 2, resolution: "1080p", analytics: ["Restricted Area"] },
  { id: "CAM-PM-310", name: "Perimeter East", zoneId: "firepump", status: "online", events24h: 4, resolution: "4K", analytics: ["Fence Intrusion"] },
  { id: "CAM-GN-401", name: "Generator House", zoneId: "generator", status: "online", events24h: 1, resolution: "1080p", analytics: ["Restricted Area"] },
];

export interface ComplianceCategory {
  id: string;
  name: string;
  score: number;
  state: ComplianceState;
  standard: string;
  openFindings: number;
  lastAudit: string;
  checks: { label: string; pass: boolean; note: string }[];
}

export const COMPLIANCE: ComplianceCategory[] = [
  { id: "fire", name: "Fire Safety", score: 82, state: "action", standard: "Bangladesh Fire Licence / RSC", openFindings: 3, lastAudit: "12 Jun", checks: [
    { label: "Hydrant pressure ≥ 7 bar", pass: true, note: "7.2 bar at fire pump" },
    { label: "Exit routes unobstructed", pass: false, note: "Exit D-2 blocked at Loading Dock" },
    { label: "Extinguisher servicing current", pass: true, note: "418 / 418 units in date" },
    { label: "Fire drill within 90 days", pass: true, note: "Last drill 04 Jun — 4m 12s" },
  ] },
  { id: "ppe", name: "PPE Compliance", score: 91, state: "minor", standard: "Internal EHS SOP-14", openFindings: 2, lastAudit: "Today", checks: [
    { label: "Cut-glove usage on cutting floor", pass: false, note: "92% vs 98% target" },
    { label: "Mask compliance in washing", pass: true, note: "99%" },
    { label: "Ear protection in boiler", pass: true, note: "100%" },
  ] },
  { id: "restricted", name: "Restricted Area Control", score: 87, state: "minor", standard: "C-TPAT 5.2", openFindings: 2, lastAudit: "Today", checks: [
    { label: "Bonded area badge enforcement", pass: false, note: "1 unresolved entry (INC-4815)" },
    { label: "Server room dual-auth", pass: true, note: "Enabled" },
    { label: "Chemical store access log", pass: true, note: "Complete" },
  ] },
  { id: "exits", name: "Emergency Exit Compliance", score: 64, state: "critical", standard: "RSC Structural & Fire", openFindings: 1, lastAudit: "Today", checks: [
    { label: "All 22 exits clear", pass: false, note: "1 exit blocked >18 min" },
    { label: "Signage illuminated", pass: true, note: "22 / 22" },
    { label: "Doors open outward", pass: true, note: "Verified 09 Jun" },
  ] },
  { id: "visitor", name: "Visitor Management", score: 88, state: "minor", standard: "C-TPAT 6.1", openFindings: 1, lastAudit: "Today", checks: [
    { label: "All visitors escorted", pass: false, note: "1 escort gap, 4 min" },
    { label: "Photo ID captured", pass: true, note: "31 / 31 today" },
    { label: "Badge returned on exit", pass: true, note: "24 / 24 departed" },
  ] },
  { id: "housekeeping", name: "Housekeeping", score: 79, state: "action", standard: "5S / Internal", openFindings: 4, lastAudit: "Today", checks: [
    { label: "Aisles clear on sewing floor", pass: false, note: "Line 14 trolley obstruction" },
    { label: "Waste segregation", pass: true, note: "Compliant" },
    { label: "Wet-floor signage", pass: false, note: "Missing wash bay 3" },
  ] },
  { id: "chemical", name: "Chemical Storage", score: 58, state: "critical", standard: "DoE / ZDHC MRSL", openFindings: 3, lastAudit: "Today", checks: [
    { label: "Secondary containment in use", pass: false, note: "Spill at decant station" },
    { label: "MSDS displayed", pass: true, note: "All 46 chemicals" },
    { label: "Incompatible segregation", pass: true, note: "Verified" },
  ] },
  { id: "dock", name: "Loading Dock Compliance", score: 71, state: "action", standard: "C-TPAT 4.4", openFindings: 2, lastAudit: "Today", checks: [
    { label: "7-point container inspection", pass: true, note: "18 / 18 containers" },
    { label: "Seal verification logged", pass: false, note: "1 pending (TA-1147)" },
    { label: "Dwell time under 90 min", pass: false, note: "2 trucks exceeded" },
  ] },
  { id: "buyer", name: "Buyer Compliance", score: 93, state: "compliant", standard: "Inditex / H&M / GAP", openFindings: 1, lastAudit: "18 Jun", checks: [
    { label: "CAP items closed on time", pass: true, note: "11 / 12" },
    { label: "Sub-contracting disclosure", pass: true, note: "Current" },
    { label: "Traceability records", pass: true, note: "Complete" },
  ] },
  { id: "ctpat", name: "C-TPAT Compliance", score: 90, state: "minor", standard: "CBP C-TPAT MSC", openFindings: 2, lastAudit: "02 Jun", checks: [
    { label: "Perimeter integrity", pass: true, note: "No breach confirmed" },
    { label: "Access control at all points", pass: false, note: "Tailgating event open" },
    { label: "Cargo staging monitored", pass: true, note: "CCTV coverage 100%" },
  ] },
  { id: "social", name: "Social Compliance", score: 95, state: "compliant", standard: "SEDEX / BSCI", openFindings: 0, lastAudit: "22 May", checks: [
    { label: "Working hours records", pass: true, note: "Verified" },
    { label: "Grievance channel active", pass: true, note: "6 cases, all closed" },
    { label: "Childcare & clinic staffed", pass: true, note: "Fully staffed" },
  ] },
];

export interface Visitor {
  id: string;
  name: string;
  company: string;
  purpose: string;
  host: string;
  checkIn: string;
  checkOut: string | null;
  escort: "escorted" | "unescorted" | "completed";
  zone: string;
}

export const VISITORS: Visitor[] = [
  { id: "V-2291", name: "Marta Ruiz", company: "Inditex Audit", purpose: "Social compliance audit", host: "M. Rahman", checkIn: "08:41", checkOut: null, escort: "unescorted", zone: "visitor" },
  { id: "V-2292", name: "Kenji Sato", company: "Uniqlo Sourcing", purpose: "Line inspection", host: "S. Chowdhury", checkIn: "09:02", checkOut: null, escort: "escorted", zone: "sewing" },
  { id: "V-2293", name: "Rafiq Islam", company: "Dhaka Fire Service", purpose: "Fire licence verification", host: "A. Karim", checkIn: "09:20", checkOut: "10:55", escort: "completed", zone: "firepump" },
  { id: "V-2294", name: "Nadia Haque", company: "SGS Bangladesh", purpose: "Chemical audit", host: "T. Ahmed", checkIn: "10:10", checkOut: null, escort: "escorted", zone: "chemical" },
  { id: "V-2295", name: "Peter Lund", company: "H&M Production", purpose: "Buyer walkthrough", host: "M. Rahman", checkIn: "10:32", checkOut: null, escort: "escorted", zone: "finishing" },
  { id: "V-2296", name: "Sabbir Alam", company: "Bengal Logistics", purpose: "Container pickup", host: "R. Das", checkIn: "10:48", checkOut: null, escort: "escorted", zone: "dock" },
  { id: "V-2297", name: "Ayesha Noor", company: "Grameen Medical", purpose: "Clinic supply", host: "F. Sultana", checkIn: "11:05", checkOut: "11:40", escort: "completed", zone: "utility" },
];

export interface Responder {
  id: string;
  name: string;
  role: "guard" | "fire" | "medical" | "patrol";
  zoneId: string;
  status: "available" | "engaged" | "patrolling";
  team: string;
}

export const RESPONDERS: Responder[] = [
  { id: "G-01", name: "Md. Salauddin", role: "guard", zoneId: "gate", status: "engaged", team: "Gate Team A" },
  { id: "G-02", name: "Jahangir Alam", role: "guard", zoneId: "bonded", status: "available", team: "Bonded Watch" },
  { id: "G-03", name: "Rubel Mia", role: "patrol", zoneId: "parking", status: "patrolling", team: "Perimeter Patrol 2" },
  { id: "G-04", name: "Kamrul Hasan", role: "guard", zoneId: "dock", status: "engaged", team: "Dock Security" },
  { id: "F-01", name: "Fire Squad Alpha", role: "fire", zoneId: "firepump", status: "available", team: "6 members" },
  { id: "F-02", name: "Fire Squad Bravo", role: "fire", zoneId: "boiler", status: "available", team: "5 members" },
  { id: "M-01", name: "Clinic Response", role: "medical", zoneId: "utility", status: "available", team: "2 nurses, 1 doctor" },
  { id: "M-02", name: "First Aid Team C", role: "medical", zoneId: "sewing", status: "available", team: "8 trained responders" },
  { id: "G-05", name: "Shahin Reza", role: "guard", zoneId: "chemical", status: "engaged", team: "EHS Standby" },
  { id: "G-06", name: "Tanvir Hossain", role: "patrol", zoneId: "visitor", status: "patrolling", team: "Perimeter Patrol 1" },
];

export const ASSEMBLY_POINTS = [
  { id: "AP-1", name: "Assembly Point North", zoneId: "visitor", capacity: 1200 },
  { id: "AP-2", name: "Assembly Point Yard", zoneId: "parking", capacity: 1800 },
  { id: "AP-3", name: "Assembly Point East", zoneId: "generator", capacity: 900 },
];

export const HOURLY_EVENTS = [
  { hour: "06", incidents: 2, ppe: 1, access: 1 },
  { hour: "07", incidents: 5, ppe: 2, access: 2 },
  { hour: "08", incidents: 9, ppe: 3, access: 5 },
  { hour: "09", incidents: 12, ppe: 5, access: 4 },
  { hour: "10", incidents: 8, ppe: 3, access: 3 },
  { hour: "11", incidents: 14, ppe: 4, access: 6 },
  { hour: "12", incidents: 6, ppe: 2, access: 2 },
  { hour: "13", incidents: 7, ppe: 3, access: 2 },
  { hour: "14", incidents: 4, ppe: 1, access: 1 },
];

export const WEEKLY_POSTURE = [
  { day: "Mon", score: 88 },
  { day: "Tue", score: 90 },
  { day: "Wed", score: 86 },
  { day: "Thu", score: 84 },
  { day: "Fri", score: 81 },
  { day: "Sat", score: 83 },
  { day: "Today", score: 79 },
];

export interface ReportDef {
  id: string;
  name: string;
  period: string;
  owner: string;
  sections: { title: string; body: string }[];
}

export const REPORTS: ReportDef[] = [
  { id: "RPT-DAILY", name: "Daily Security Brief", period: "27 Jul 2026", owner: "Security Director", sections: [
    { title: "Posture summary", body: "Overall security & compliance posture 79/100, down 4 points day-on-day, driven by two critical events at Loading Dock and Chemical Storage." },
    { title: "Incidents", body: "14 AI-detected events; 6 open, 3 acknowledged, 2 dispatched, 3 resolved. Mean acknowledgement time 3m 41s." },
    { title: "Actions", body: "Clear Exit D-2, complete chemical spill remediation, verify container seal TA-1147." },
  ] },
  { id: "RPT-WEEKLY", name: "Weekly Compliance Report", period: "Week 30, 2026", owner: "Compliance Director", sections: [
    { title: "Trend", body: "Posture declined from 88 to 79 across the week; housekeeping and dock compliance are the primary contributors." },
    { title: "Repeat findings", body: "Aisle obstruction on sewing floor recurred 4 times — recommend structural aisle marking." },
    { title: "Closed items", body: "9 of 12 corrective actions closed on schedule." },
  ] },
  { id: "RPT-MONTHLY", name: "Monthly Executive Summary", period: "July 2026", owner: "Corporate Security", sections: [
    { title: "Key metrics", body: "312 AI events, 0 lost-time injuries, 2 fire drills, 98.4% camera uptime across 178 cameras." },
    { title: "Risk outlook", body: "Chemical storage and loading dock remain the two highest residual-risk zones." },
    { title: "Investment", body: "Proposed: 12 additional thermal cameras for boiler and chemical areas." },
  ] },
  { id: "RPT-BUYER", name: "Buyer Audit Pack", period: "Inditex — Q3", owner: "Compliance Director", sections: [
    { title: "Scope", body: "Social compliance, fire safety, chemical management, and security of supply chain." },
    { title: "Evidence", body: "142 CCTV evidence clips indexed, 46 MSDS records, 18 container inspection logs." },
    { title: "Open CAP", body: "1 item pending: emergency exit management procedure revision." },
  ] },
  { id: "RPT-FIRE", name: "Fire Safety Report", period: "27 Jul 2026", owner: "EHS Manager", sections: [
    { title: "Systems", body: "Hydrant 7.2 bar, jockey pump nominal, 418 extinguishers in service date." },
    { title: "Exits", body: "21 of 22 exits clear; Exit D-2 obstructed for 18 minutes at Loading Dock." },
    { title: "Drills", body: "Last full evacuation drill 04 Jun 2026, clearance time 4m 12s across 3,180 workers." },
  ] },
  { id: "RPT-VISITOR", name: "Visitor Log", period: "27 Jul 2026", owner: "Front Desk / Security", sections: [
    { title: "Volume", body: "31 visitors registered, 24 departed, 7 on site at time of report." },
    { title: "Exceptions", body: "1 escort gap of 4 minutes (V-2291), no overstays beyond authorised window." },
    { title: "Buyers on site", body: "Inditex, Uniqlo, H&M representatives present." },
  ] },
  { id: "RPT-INCIDENT", name: "Incident Summary", period: "27 Jul 2026", owner: "Security Director", sections: [
    { title: "Breakdown", body: "Critical 2, high 3, medium 6, low 3." },
    { title: "Top zone", body: "Loading Dock generated the highest severity-weighted risk score today." },
    { title: "AI performance", body: "Average detection confidence 0.89; 1 false positive tuned (fence intrusion)." },
  ] },
];

export const severityColor: Record<Severity, string> = {
  critical: "var(--critical)",
  high: "var(--alert)",
  medium: "var(--warn)",
  low: "var(--signal)",
};

export const complianceColor: Record<ComplianceState, string> = {
  compliant: "var(--ok)",
  minor: "var(--warn)",
  action: "var(--alert)",
  critical: "var(--critical)",
};

export const complianceLabel: Record<ComplianceState, string> = {
  compliant: "Fully compliant",
  minor: "Minor concern",
  action: "Action recommended",
  critical: "Critical non-compliance",
};

/* ── Vehicle tracking ─────────────────────────────────────────── */
export interface Vehicle {
  id: string;
  plate: string;
  type: "container" | "covered-van" | "staff-bus" | "pickup" | "visitor-car";
  carrier: string;
  zoneId: string;
  status: "in-yard" | "at-dock" | "in-transit" | "cleared" | "flagged";
  dwellMin: number;
  seal: "verified" | "pending" | "broken" | "n/a";
  driver: string;
  entered: string;
  purpose: string;
}

export const VEHICLES: Vehicle[] = [
  { id: "VH-01", plate: "DHK-METRO-TA-1147", type: "container", carrier: "Bengal Logistics", zoneId: "parking", status: "flagged", dwellMin: 112, seal: "pending", driver: "Sabbir Alam", entered: "09:13", purpose: "Export pickup — H&M PO 88214" },
  { id: "VH-02", plate: "DHK-METRO-TA-9082", type: "container", carrier: "Ocean Freight BD", zoneId: "dock", status: "at-dock", dwellMin: 41, seal: "verified", driver: "Nurul Hoque", entered: "10:44", purpose: "Loading Dock 2 — Inditex" },
  { id: "VH-03", plate: "DHK-GA-3391", type: "covered-van", carrier: "Ha-Meem Internal", zoneId: "bonded", status: "in-yard", dwellMin: 22, seal: "verified", driver: "Rafiqul Islam", entered: "11:14", purpose: "Bonded fabric transfer" },
  { id: "VH-04", plate: "DHK-SHA-7712", type: "staff-bus", carrier: "Ha-Meem Transport", zoneId: "parking", status: "in-yard", dwellMin: 8, seal: "n/a", driver: "Jamal Uddin", entered: "11:28", purpose: "B-shift staff drop" },
  { id: "VH-05", plate: "DHK-METRO-CHA-2204", type: "pickup", carrier: "SGS Bangladesh", zoneId: "gate", status: "cleared", dwellMin: 3, seal: "n/a", driver: "Nadia Haque", entered: "10:10", purpose: "Chemical audit team" },
  { id: "VH-06", plate: "DHK-METRO-TA-6650", type: "container", carrier: "Trans-Asia Lines", zoneId: "dock", status: "at-dock", dwellMin: 67, seal: "verified", driver: "Shafiq Mia", entered: "10:19", purpose: "Loading Dock 4 — GAP" },
  { id: "VH-07", plate: "DHK-KHA-1188", type: "visitor-car", carrier: "Uniqlo Sourcing", zoneId: "visitor", status: "in-yard", dwellMin: 149, seal: "n/a", driver: "Kenji Sato", entered: "09:02", purpose: "Buyer walkthrough" },
  { id: "VH-08", plate: "DHK-METRO-TA-4471", type: "container", carrier: "Bengal Logistics", zoneId: "gate", status: "in-transit", dwellMin: 0, seal: "broken", driver: "Anwar Hossain", entered: "11:41", purpose: "Inbound trims — seal anomaly at ANPR lane" },
];

/* ── Worker safety monitoring ─────────────────────────────────── */
export interface SafetySignal {
  id: string;
  label: string;
  zoneId: string;
  value: number;
  target: number;
  unit: string;
  trend: "up" | "down" | "flat";
  state: ComplianceState;
}

export const SAFETY_SIGNALS: SafetySignal[] = [
  { id: "S1", label: "PPE adherence — cutting", zoneId: "cutting", value: 92, target: 98, unit: "%", trend: "down", state: "action" },
  { id: "S2", label: "PPE adherence — washing", zoneId: "washing", value: 99, target: 98, unit: "%", trend: "up", state: "compliant" },
  { id: "S3", label: "Aisle clearance — sewing", zoneId: "sewing", value: 0.8, target: 1.2, unit: "m", trend: "down", state: "critical" },
  { id: "S4", label: "Heat stress index — boiler", zoneId: "boiler", value: 31, target: 30, unit: "°C WBGT", trend: "up", state: "minor" },
  { id: "S5", label: "Noise exposure — washing", zoneId: "washing", value: 84, target: 85, unit: "dBA", trend: "flat", state: "compliant" },
  { id: "S6", label: "Near-miss reports (7d)", zoneId: "finishing", value: 4, target: 0, unit: "cases", trend: "down", state: "minor" },
  { id: "S7", label: "Fatigue flags — night shift", zoneId: "packing", value: 6, target: 0, unit: "workers", trend: "up", state: "action" },
  { id: "S8", label: "First-aid response time", zoneId: "utility", value: 2.4, target: 3, unit: "min", trend: "flat", state: "compliant" },
];

/* ── Intrusion & perimeter alerts ─────────────────────────────── */
export interface IntrusionAlert {
  id: string;
  label: string;
  sector: string;
  zoneId: string;
  time: string;
  severity: Severity;
  status: "open" | "verified" | "false-positive" | "resolved";
  method: "thermal" | "fence-sensor" | "ANPR" | "video-analytics" | "badge";
}

export const INTRUSIONS: IntrusionAlert[] = [
  { id: "PRM-118", label: "Perimeter climb attempt", sector: "East fence — sector E4", zoneId: "firepump", time: "07:41", severity: "low", status: "false-positive", method: "thermal" },
  { id: "PRM-119", label: "Tailgating at Gate A", sector: "Gate A turnstile", zoneId: "gate", time: "08:32", severity: "high", status: "open", method: "video-analytics" },
  { id: "PRM-120", label: "Unauthorised bonded entry", sector: "Bonded aisle B", zoneId: "bonded", time: "09:48", severity: "high", status: "verified", method: "badge" },
  { id: "PRM-121", label: "Unregistered plate at inbound lane", sector: "Gate A vehicle lane", zoneId: "gate", time: "11:41", severity: "medium", status: "open", method: "ANPR" },
  { id: "PRM-122", label: "Fence vibration burst", sector: "North fence — sector N2", zoneId: "visitor", time: "11:52", severity: "low", status: "open", method: "fence-sensor" },
  { id: "PRM-123", label: "Loitering after curfew", sector: "Truck yard west", zoneId: "parking", time: "02:14", severity: "medium", status: "resolved", method: "video-analytics" },
];

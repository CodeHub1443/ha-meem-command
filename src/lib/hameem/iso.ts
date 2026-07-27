import { useEffect, useState } from "react";

/** Ha-Meem OS shared UI helpers. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function iso(x: number, y: number, z = 0) {
  const S = 15.5;
  const X = 600 + (x - y) * S * 1.732;
  const Y = 330 + (x + y) * S - z * 26;
  return [X, Y] as const;
}

export function isoPath(pts: readonly (readonly [number, number])[]) {
  return pts.map((p) => p.join(",")).join(" ");
}

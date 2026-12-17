import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ensureStoredPitchMatchData, readPitchMatchData, writePitchMatchData } from "@/lib/pitchmatch-store";
import type { PitchMatchData } from "@/lib/pitchmatch-domain";

interface PitchMatchContextValue {
  data: PitchMatchData | null;
  refresh: () => void;
}

const PitchMatchContext = createContext<PitchMatchContextValue | null>(null);

export function PitchMatchProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PitchMatchData | null>(null);
  const refresh = useCallback(() => setData(readPitchMatchData()), []);

  useEffect(() => {
    setData(ensureStoredPitchMatchData());
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key.includes("pitchmatch-browser-preview")) refresh();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [refresh]);

  useEffect(() => {
    if (data) writePitchMatchData(data);
  }, [data]);

  const value = useMemo(() => ({ data, refresh }), [data, refresh]);
  return <PitchMatchContext.Provider value={value}>{children}</PitchMatchContext.Provider>;
}

export function usePitchMatch(): PitchMatchContextValue {
  const context = useContext(PitchMatchContext);
  if (!context) throw new Error("PitchMatchProvider is missing from the app.");
  return context;
}
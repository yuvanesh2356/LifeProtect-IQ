import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../services/api";
import type { UserProfile } from "../types/api";

interface ToastMessage {
  id: number;
  text: string;
  type: "success" | "error";
}

interface DemoContextValue {
  user: UserProfile | null;
  loadingUser: boolean;
  switchingScenario: boolean;
  refreshUser: () => Promise<void>;
  switchScenario: (key: "scenario_a" | "scenario_b" | "scenario_c") => Promise<void>;
  showToast: (text: string, type?: "success" | "error") => void;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [switchingScenario, setSwitchingScenario] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, type: "success" | "error" = "success") => {
    const id = Date.now();
    setToast({ id, text, type });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3500);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await api.getProfile();
      setUser(profile);
    } catch {
      // handled in page-level states if backend is unreachable
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const switchScenario = useCallback(
    async (key: "scenario_a" | "scenario_b" | "scenario_c") => {
      setSwitchingScenario(true);
      try {
        const updated = await api.switchScenario(key);
        setUser(updated);
        const labels = {
          scenario_a: "Scenario A – Healthy Policy",
          scenario_b: "Scenario B – Needs Attention",
          scenario_c: "Scenario C – High Continuity Risk",
        };
        showToast(`Switched to ${labels[key]}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Failed to switch scenario", "error");
      } finally {
        setSwitchingScenario(false);
      }
    },
    [showToast]
  );

  return (
    <DemoContext.Provider
      value={{ user, loadingUser, switchingScenario, refreshUser, switchScenario, showToast }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-[#DAD6CC] bg-navy px-4 py-3 text-sm font-medium text-white shadow-lg">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                toast.type === "error" ? "bg-[#E56B55]" : "bg-[#38C4B6]"
              }`}
            />
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("useDemo must be used within DemoProvider");
  }
  return ctx;
}

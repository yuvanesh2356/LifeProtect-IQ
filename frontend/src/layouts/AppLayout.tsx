import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  BookOpen,
  Calculator,
  Compass,
  FileText,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useDemo } from "../context/DemoContext";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/learn", label: "Learn", icon: BookOpen },
  { to: "/assess", label: "Assess", icon: Calculator },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/policypulse", label: "PolicyPulse", icon: Activity, badge: "Flagship" },
  { to: "/policies", label: "My Policies", icon: FileText },
  { to: "/profile", label: "Profile", icon: User },
];

const SCENARIOS = [
  { key: "scenario_a", label: "Scenario A: Healthy Policy" },
  { key: "scenario_b", label: "Scenario B: Needs Attention" },
  { key: "scenario_c", label: "Scenario C: High Continuity Risk" },
] as const;

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, switchScenario, switchingScenario } = useDemo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const activeScenario = user?.active_scenario_key || "scenario_b";

  return (
    <div className="min-h-screen bg-ivory text-ink lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-[#E6E3DA] lg:bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#EFECE4] px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
            <ShieldCheck className="h-5 w-5 text-[#38C4B6]" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-navy">LifeProtect IQ</p>
            <p className="text-[11px] font-medium text-ink-secondary">PolicyPulse Platform</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-navy text-white"
                      : "text-ink-secondary hover:bg-[#F5F2EA] hover:text-navy"
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-gold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="m-3 rounded-2xl border border-[#E6E3DA] bg-[#FBF9F2] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
            IdeationX 3.0 Prototype
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            Understand Your Policy. Stay Protected. Built by Team InnovateX.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy/40" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-72 flex-col bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-white">
                  <ShieldCheck className="h-4 w-4 text-[#38C4B6]" />
                </div>
                <span className="text-base font-bold text-navy">LifeProtect IQ</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-[#F5F2EA]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        isActive ? "bg-navy text-white" : "text-ink-secondary hover:bg-[#F5F2EA]"
                      }`
                    }
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-gold">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-[#E6E3DA] bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-[#E6E3DA] p-2 text-navy lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-navy">
                  Welcome back, {user?.full_name || "Yuvanesh"}
                </p>
                <p className="text-xs text-ink-secondary">
                  Understand Your Policy. Stay Protected.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Demo Mode Pill */}
              <span className="hidden rounded-full border border-gold/40 bg-gold-light px-3 py-1 text-[11px] font-semibold tracking-wide text-[#8B6B1E] md:inline-flex">
                DEMO MODE – SYNTHETIC DATA
              </span>

              {/* Scenario Switcher */}
              <select
                aria-label="Select demo policy scenario"
                value={activeScenario}
                disabled={switchingScenario}
                onChange={(e) =>
                  switchScenario(e.target.value as "scenario_a" | "scenario_b" | "scenario_c")
                }
                className="rounded-xl border border-[#DAD6CC] bg-[#FBF9F2] px-2.5 py-1.5 text-xs font-medium text-navy focus:border-teal focus:outline-none"
              >
                {SCENARIOS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>

              {/* Notification Icon */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setProfileMenuOpen(false);
                  }}
                  className="relative rounded-xl border border-[#E6E3DA] bg-white p-2 text-navy hover:bg-[#F5F2EA]"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal" />
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#E6E3DA] bg-white p-4 shadow-xl">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Prototype Notifications
                    </p>
                    <div className="mt-3 space-y-2.5 text-xs">
                      <div className="rounded-xl bg-[#F8F6F0] p-2.5">
                        <p className="font-semibold text-navy">PolicyPulse Active Scenario</p>
                        <p className="mt-0.5 text-ink-secondary">
                          Viewing synthetic {activeScenario.replace("_", " ").toUpperCase()}.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate("/policypulse");
                        }}
                        className="w-full rounded-xl bg-teal-light px-3 py-2 text-center font-medium text-teal-dark hover:bg-teal/15"
                      >
                        Open PolicyPulse Dashboard
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#E6E3DA] bg-white px-2.5 py-1.5 text-sm font-medium text-navy hover:bg-[#F5F2EA]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
                    {(user?.full_name || "Y").charAt(0)}
                  </span>
                  <span className="hidden sm:inline">{user?.full_name || "Yuvanesh"}</span>
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E6E3DA] bg-white p-2 shadow-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate("/profile");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-navy hover:bg-[#F5F2EA]"
                    >
                      <User className="h-4 w-4 text-ink-secondary" />
                      Profile & Consent
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate("/policies");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-navy hover:bg-[#F5F2EA]"
                    >
                      <FileText className="h-4 w-4 text-ink-secondary" />
                      My Sample Policies
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Demo Banner */}
          <div className="border-t border-[#EFECE4] bg-gold-light/60 px-4 py-1 text-center text-[11px] font-semibold text-[#8B6B1E] md:hidden">
            DEMO MODE – SYNTHETIC DATA
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

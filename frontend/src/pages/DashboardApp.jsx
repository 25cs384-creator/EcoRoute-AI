import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BookOpen,
  ClipboardCheck,
  Cpu,
  FileText,
  Fuel,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Radio,
  Route,
  Settings,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import EcoLogo from "../components/EcoLogo";
import { api, clearAuth } from "../api";
import AdminOverviewView from "../views/AdminOverviewView";
import WasteRequestsView from "../views/WasteRequestsView";
import AIAssignmentView from "../views/AIAssignmentView";
import FleetManagementView from "../views/FleetManagementView";
import LiveTrackingView from "../views/LiveTrackingView";
import RouteOptimizationView from "../views/RouteOptimizationView";
import CollectionManagementView from "../views/CollectionManagementView";
import FuelEmissionsView from "../views/FuelEmissionsView";
import ReportsView from "../views/ReportsView";
import ResearchAboutView from "../views/ResearchAboutView";
import SettingsView from "../views/SettingsView";
import HouseholdPortalView from "../views/HouseholdPortalView";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, roles: ["admin", "household", "team"] },
  { id: "requests", label: "Waste Requests", icon: Trash2, roles: ["admin", "household", "team"] },
  { id: "ai-assignment", label: "AI Vehicle Assignment", icon: Cpu, roles: ["admin", "team"] },
  { id: "fleet", label: "Fleet Management", icon: Truck, roles: ["admin", "team"] },
  { id: "tracking", label: "Live Vehicle Tracking", icon: MapPin, roles: ["admin", "driver", "team"] },
  { id: "routes", label: "Route Optimization", icon: Route, roles: ["admin", "driver", "team"] },
  { id: "collection", label: "Collection Management", icon: ClipboardCheck, roles: ["admin", "driver", "team"] },
  { id: "fuel", label: "Fuel & Emission Analytics", icon: Fuel, roles: ["admin", "team"] },
  { id: "reports", label: "Reports", icon: FileText, roles: ["admin", "team"] },
  { id: "research", label: "Research & About", icon: BookOpen, roles: ["admin", "household", "driver", "team"] },
  { id: "settings", label: "Settings", icon: Settings, roles: ["admin", "household", "driver", "team"] },
];

export default function DashboardApp({ user, onLogout }) {
  const navigate = useNavigate();
  const visibleNav = useMemo(
    () => NAV_ITEMS.filter((n) => n.roles.includes(user?.role || "admin")),
    [user?.role]
  );

  const defaultTab = user?.role === "driver" ? "collection" : "overview";
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [inspectReqId, setInspectReqId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [fuelData, setFuelData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [routesData, setRoutesData] = useState(null);
  const [smartBins, setSmartBins] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadAll = useCallback(async () => {
    try {
      const [an, fd, reqs, vehs, rts, bins, incs, notifs] = await Promise.all([
        api.getDashboardAnalytics(),
        api.getFuelEmissions(),
        api.getRequests(),
        api.getVehicles(),
        api.getRoutes(),
        api.getSmartBins(),
        api.getIncidents(),
        api.getNotifications(user?.role),
      ]);
      setAnalytics(an);
      setFuelData(fd);
      setRequests(reqs);
      setVehicles(vehs);
      setRoutesData(rts);
      setSmartBins(bins);
      setIncidents(incs);
      setNotifications(notifs);
    } catch (err) {
      console.error("Failed loading dashboard data:", err);
    }
  }, [user?.role]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Real-time WebSocket sync
  useEffect(() => {
    const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
    const wsBase = rawApiUrl
      ? rawApiUrl.replace(/^http/, "ws")
      : `${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}`;
    const wsUrl = `${wsBase}/ws/realtime`;
    let ws;
    let alive = true;

    try {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => alive && setWsConnected(true);
      ws.onclose = () => alive && setWsConnected(false);
      ws.onmessage = () => {
        if (alive) loadAll();
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      alive = false;
      if (ws) ws.close();
    };
  }, [loadAll]);

  const handleSimulateBin = async () => {
    setBusyAction(true);
    try {
      await api.simulateSmartBinPing({});
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleSimulateGps = async () => {
    setBusyAction(true);
    try {
      await api.simulateGpsStep();
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleRecalculateAll = async () => {
    setBusyAction(true);
    try {
      await api.recalculateAll();
      await loadAll();
    } finally {
      setBusyAction(false);
    }
  };

  const handleSignOut = () => {
    clearAuth();
    if (onLogout) onLogout();
    navigate("/auth");
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-green-950 text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          <div className="flex items-center justify-between">
            <Link to="/">
              <EcoLogo dark />
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-emerald-200 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-white/10 rounded-xl p-3 text-xs space-y-0.5">
            <div className="text-emerald-300 font-bold uppercase tracking-wider text-[10px]">
              {user?.role === "admin"
                ? "Administrator"
                : user?.role === "driver"
                ? "Collection Driver"
                : user?.role === "team"
                ? "Municipal Team"
                : "Household / Business"}
            </div>
            <div className="font-bold text-white truncate">{user?.full_name}</div>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-emerald-500 text-green-950 shadow-sm"
                      : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-green-900 space-y-2">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out / Switch Role
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-green-950">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || "Dashboard"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                wsConnected
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${wsConnected ? "text-emerald-600" : "text-slate-400"}`} />
              {wsConnected ? "Real-Time Sync Active" : "Sync Polling"}
            </div>

            <span className="hidden md:inline-block text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full">
              Simulated GPS &amp; Demo Data
            </span>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="p-3.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">Live Alerts &amp; Notifications</span>
                    <button
                      onClick={async () => {
                        await api.markAllRead();
                        await loadAll();
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 text-center">No notifications yet.</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-3 text-xs space-y-0.5 ${n.is_read ? "bg-white" : "bg-emerald-50/50"}`}>
                          <div className="font-bold text-slate-900">{n.title}</div>
                          <div className="text-slate-600">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="p-4 sm:p-6 flex-1 max-w-[1600px] w-full mx-auto">
          {activeTab === "overview" && user?.role === "household" && (
            <HouseholdPortalView
              user={user}
              requests={requests}
              notifications={notifications}
              onNavigateView={setActiveTab}
            />
          )}

          {activeTab === "overview" && user?.role !== "household" && (
            <AdminOverviewView
              analytics={analytics}
              vehicles={vehicles}
              requests={requests}
              routesData={routesData}
              smartBins={smartBins}
              incidents={incidents}
              onSimulateBin={handleSimulateBin}
              onSimulateGps={handleSimulateGps}
              onRecalculateAll={handleRecalculateAll}
              onNavigateView={setActiveTab}
              busyAction={busyAction}
            />
          )}

          {activeTab === "requests" && (
            <WasteRequestsView
              user={user}
              requests={requests}
              vehicles={vehicles}
              smartBins={smartBins}
              onRefresh={loadAll}
              onInspectAi={
                user?.role === "household"
                  ? null
                  : (rid) => {
                      setInspectReqId(rid);
                      setActiveTab("ai-assignment");
                    }
              }
            />
          )}

          {activeTab === "ai-assignment" && (
            <AIAssignmentView
              requests={requests}
              vehicles={vehicles}
              initialRequestId={inspectReqId}
              onRefresh={loadAll}
            />
          )}

          {activeTab === "fleet" && (
            <FleetManagementView
              vehicles={vehicles}
              requests={requests}
              routesData={routesData}
              onRefresh={loadAll}
            />
          )}

          {activeTab === "tracking" && (
            <LiveTrackingView
              vehicles={vehicles}
              requests={requests}
              routesData={routesData}
              smartBins={smartBins}
              incidents={incidents}
              onSimulateGps={handleSimulateGps}
            />
          )}

          {activeTab === "routes" && (
            <RouteOptimizationView
              vehicles={vehicles}
              requests={requests}
              routesData={routesData}
              incidents={incidents}
              onRefresh={loadAll}
            />
          )}

          {activeTab === "collection" && (
            <CollectionManagementView
              user={user}
              vehicles={vehicles}
              requests={requests}
              routesData={routesData}
              incidents={incidents}
              onRefresh={loadAll}
            />
          )}

          {activeTab === "fuel" && <FuelEmissionsView fuelData={fuelData} />}
          {activeTab === "reports" && <ReportsView />}
          {activeTab === "research" && <ResearchAboutView />}
          {activeTab === "settings" && <SettingsView user={user} onRefresh={loadAll} />}
        </main>
      </div>
    </div>
  );
}

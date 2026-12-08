import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  Clock,
  Fuel,
  Leaf,
  Navigation,
  Package,
  RefreshCw,
  Route,
  Sparkles,
  Trash2,
  Truck,
  Wrench,
} from "lucide-react";
import EcoMap from "../components/EcoMap";
import WorkflowBanner from "../components/WorkflowBanner";

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#14b8a6", "#10b981"];

export default function AdminOverviewView({
  analytics,
  vehicles,
  requests,
  routesData,
  smartBins,
  incidents,
  onSimulateBin,
  onSimulateGps,
  onRecalculateAll,
  onNavigateView,
  busyAction,
}) {
  const kpis = analytics?.kpis || {};
  const charts = analytics?.charts || {};

  const kpiCards = [
    { label: "Total Requests", value: kpis.total_requests ?? 0, icon: Package, color: "text-slate-700 bg-slate-100" },
    { label: "Pending Requests", value: kpis.pending_requests ?? 0, icon: Clock, color: "text-amber-700 bg-amber-100" },
    { label: "Assigned Requests", value: kpis.assigned_requests ?? 0, icon: Sparkles, color: "text-blue-700 bg-blue-100" },
    { label: "En-Route Collections", value: kpis.en_route_collections ?? 0, icon: Navigation, color: "text-indigo-700 bg-indigo-100" },
    { label: "Completed Collections", value: (kpis.completed_collections ?? 0) + (kpis.collected_collections ?? 0), icon: CheckCircle2, color: "text-emerald-700 bg-emerald-100" },
    { label: "Available Vehicles", value: kpis.available_vehicles ?? 0, icon: Truck, color: "text-emerald-700 bg-emerald-100" },
    { label: "Active Vehicles", value: kpis.active_vehicles ?? 0, icon: Activity, color: "text-sky-700 bg-sky-100" },
    { label: "Under Maintenance", value: kpis.maintenance_vehicles ?? 0, icon: Wrench, color: "text-red-700 bg-red-100" },
    { label: "Total Waste Collected", value: `${kpis.total_waste_collected_kg ?? 0} kg`, icon: Trash2, color: "text-teal-700 bg-teal-100" },
    { label: "Total Distance", value: `${kpis.total_distance_travelled_km ?? 0} km`, icon: Route, color: "text-green-800 bg-green-100" },
    { label: "Est. Fuel Used / Saved", value: `${kpis.estimated_fuel_used_l ?? 0}L / -${kpis.estimated_fuel_saved_l ?? 0}L`, icon: Fuel, color: "text-amber-700 bg-amber-100" },
    { label: "Est. CO2 Reduction", value: `${kpis.estimated_co2_reduction_kg ?? 0} kg`, icon: Leaf, color: "text-emerald-800 bg-emerald-100" },
  ];

  return (
    <div className="space-y-6">
      {/* Demo Control Strip */}
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-emerald-800 rounded-2xl p-4 text-white flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            Central Municipal Command · Clearly Labelled Demo &amp; Simulated Telemetry
          </div>
          <h2 className="text-lg font-bold">Live Operations Overview &amp; AI Dispatch Controls</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onSimulateBin}
            disabled={busyAction}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors cursor-pointer"
          >
            + Trigger Smart Bin IoT Alert
          </button>
          <button
            onClick={onSimulateGps}
            disabled={busyAction}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold transition-colors cursor-pointer"
          >
            Simulate GPS Step
          </button>
          <button
            onClick={onRecalculateAll}
            disabled={busyAction}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-green-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busyAction ? "animate-spin" : ""}`} /> Run AI Dispatch &amp; Route Optimization
          </button>
        </div>
      </div>

      {/* 12 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-500 leading-tight">{c.label}</span>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${c.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-lg font-extrabold text-slate-900">{c.value}</div>
            </div>
          );
        })}
      </div>

      {/* 9-Step Workflow Visualizer */}
      <WorkflowBanner activeStep={9} compact />

      {/* Live Map + Quick Pending Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900">Live Multi-Vehicle Map &amp; Optimized Routes</h3>
              <p className="text-xs text-slate-500">
                Real-time simulated GPS positions, pending collection points, smart bins, and active traffic detours
              </p>
            </div>
            <button
              onClick={() => onNavigateView("routes")}
              className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Open Route Studio →
            </button>
          </div>
          <EcoMap
            vehicles={vehicles}
            requests={requests}
            routes={routesData?.routes || []}
            smartBins={smartBins}
            incidents={incidents}
            unloadingFacility={routesData?.unloading_facility}
            height="410px"
          />
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900">Pending &amp; Priority Queue</h3>
            <button
              onClick={() => onNavigateView("ai-assignment")}
              className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              Inspect AI Match →
            </button>
          </div>
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[380px] pr-1">
            {requests.slice(0, 7).map((r) => (
              <div key={r.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-green-950">{r.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      r.priority === "Critical"
                        ? "bg-red-100 text-red-700"
                        : r.priority === "High"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {r.priority}
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-800">
                  {r.waste_type} · {r.quantity_kg} kg · {r.area_zone}
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Status: <strong className="text-slate-700">{r.status}</strong></span>
                  <span>{r.assigned_vehicle_id || "Unassigned"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 7 Analytics Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Waste Requests by Area */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Waste Requests &amp; Load by Area</h3>
          <p className="text-xs text-slate-500 mb-3">Volume (kg) and request count across municipal zones</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.requests_by_area || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="area" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="total_kg" name="Waste (kg)" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="requests" name="Requests" fill="#14532d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Collection Status Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Waste Collection Status Distribution</h3>
          <p className="text-xs text-slate-500 mb-3">Real-time pipeline split across all 5 tracking states</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.status_distribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={3}
                  label
                >
                  {(charts.status_distribution || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Vehicle Utilization */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Fleet Vehicle Capacity Utilization (%)</h3>
          <p className="text-xs text-slate-500 mb-3">Current payload relative to maximum carrying capacity</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.vehicle_utilization || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="vehicle_id" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="utilization_pct" name="Utilization %" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Daily Collection Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Daily Collection Performance (Simulated Baseline)</h3>
          <p className="text-xs text-slate-500 mb-3">Completed collections vs. fleet route efficiency %</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.daily_performance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="#10b981" strokeWidth={2.5} />
                <Line type="monotone" dataKey="efficiency_pct" name="Efficiency %" stroke="#14532d" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 5. Fuel Consumption & Distance Trends */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Conventional vs. Optimized Distance &amp; Fuel Trends</h3>
          <p className="text-xs text-slate-500 mb-3">Weekly km reduction achieved via AI dynamic routing</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.weekly_fuel_co2 || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="conventional_km" name="Conventional (km)" fill="#94a3b8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="optimized_km" name="EcoRoute AI (km)" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6 & 7. CO2 Reduction & Requests Over Time */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-1">CO2 Reduction Analytics &amp; Intraday Demand</h3>
          <p className="text-xs text-slate-500 mb-3">Estimated CO2 prevented (kg) &amp; fuel saved (L)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.weekly_fuel_co2 || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="co2_reduced_kg" name="CO2 Reduced (kg)" stroke="#10b981" fill="#d1fae5" strokeWidth={2.5} />
                <Area type="monotone" dataKey="fuel_saved_l" name="Fuel Saved (L)" stroke="#f59e0b" fill="#fef3c7" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 7th Visualization: Requests Over Time */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="font-bold text-slate-900 text-sm mb-1">Collection Requests Over Time</h3>
        <p className="text-xs text-slate-500 mb-3">Intraday waste collection request volume across city zones</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.requests_over_time || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="requests" name="Incoming Requests" stroke="#14532d" fill="#bbf7d0" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

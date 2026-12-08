import React from "react";
import { Bell, CheckCircle2, Clock, Package, Plus, Truck } from "lucide-react";
import StatusTimeline from "../components/StatusTimeline";

export default function HouseholdPortalView({
  user,
  requests,
  notifications,
  onNavigateView,
}) {
  const myRequests = requests.filter(
    (r) => r.requester_id === user?.id || r.requester_name === user?.full_name || r.source_type !== "Smart Bin"
  );
  const pendingCount = myRequests.filter((r) => r.status === "Pending").length;
  const activeCount = myRequests.filter((r) => ["Assigned", "En Route", "Collected"].includes(r.status)).length;
  const doneCount = myRequests.filter((r) => r.status === "Completed").length;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-950 to-emerald-800 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Citizen &amp; Business Waste Portal
          </div>
          <h2 className="text-2xl font-extrabold mt-1">Welcome, {user?.full_name}</h2>
          <p className="text-xs text-emerald-100 mt-1">
            Submit segregated waste pickup requests, view assigned vehicles, and track collection progress in real time.
          </p>
        </div>
        <button
          onClick={() => onNavigateView("requests")}
          className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-green-950 font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Waste Request
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Pending Requests</div>
            <div className="text-2xl font-extrabold text-amber-600">{pendingCount}</div>
          </div>
          <Clock className="w-8 h-8 text-amber-500 bg-amber-50 p-1.5 rounded-xl" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Assigned / En Route</div>
            <div className="text-2xl font-extrabold text-blue-600">{activeCount}</div>
          </div>
          <Truck className="w-8 h-8 text-blue-600 bg-blue-50 p-1.5 rounded-xl" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-semibold">Completed Pickups</div>
            <div className="text-2xl font-extrabold text-emerald-600">{doneCount}</div>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-600 bg-emerald-50 p-1.5 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" /> Live Collection Tracking
          </h3>
          <div className="space-y-3">
            {myRequests.slice(0, 6).map((r) => (
              <div key={r.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <span className="font-extrabold text-green-950">{r.id}</span> ·{" "}
                    <span className="font-semibold">{r.waste_type} ({r.quantity_kg} kg)</span> ·{" "}
                    <span className="text-slate-600">{r.area_zone}</span>
                  </div>
                  <div className="text-xs bg-white px-2.5 py-1 rounded-full border border-slate-200 font-semibold">
                    Vehicle: <b>{r.assigned_vehicle_id || "Awaiting Dispatch"}</b>
                  </div>
                </div>
                <StatusTimeline status={r.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald-600" /> Collection Notifications
          </h3>
          <div className="space-y-2.5">
            {notifications.slice(0, 6).map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                <div className="font-bold text-slate-900">{n.title}</div>
                <div className="text-slate-600">{n.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

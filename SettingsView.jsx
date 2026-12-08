import React, { useState } from "react";
import { RefreshCw, ShieldCheck, Info } from "lucide-react";
import { api } from "../api";

export default function SettingsView({ user, onRefresh }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const handleResetDemo = async () => {
    setBusy(true);
    setMsg("");
    try {
      await api.resetDemo();
      await onRefresh();
      setMsg("Demo database reset to initial Smart India Hackathon 2026 baseline.");
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
        <h2 className="text-xl font-extrabold text-green-950 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600" /> Account &amp; System Settings
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Signed-in User</div>
            <div className="font-bold text-slate-900">{user?.full_name}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Role &amp; Access Level</div>
            <div className="font-bold text-emerald-700 uppercase">{user?.role}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Email</div>
            <div className="font-medium text-slate-800">{user?.email}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Organization / Unit</div>
            <div className="font-medium text-slate-800">{user?.organization || "EcoRoute AI User"}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900">SIH 2026 Demonstration Mode Controls</h3>
        <p className="text-sm text-slate-600">
          Use this control during jury walkthroughs to reset requests, vehicle capacities, traffic incidents,
          smart bins, and optimized routes back to the preloaded baseline scenario.
        </p>
        {msg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {msg}
          </div>
        )}
        <button
          onClick={handleResetDemo}
          disabled={busy}
          className="px-5 py-2.5 rounded-xl bg-green-950 hover:bg-green-900 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} />
          Reset Demo Dataset to Baseline
        </button>
      </div>

      <div className="bg-amber-50 rounded-2xl border border-amber-200 p-5 flex items-start gap-3 text-sm text-amber-950">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold">Prototype &amp; Simulation Transparency Statement</div>
          <p className="text-xs mt-1 leading-relaxed">
            This application is a functional end-to-end prototype built by Team Sophrosyne for Smart India Hackathon 2026.
            Live municipal GPS feeds, traffic congestion multipliers, and ultrasonic IoT smart-bin pings are clearly
            simulated via backend telemetry services when external hardware or municipal feeds are unavailable.
          </p>
        </div>
      </div>
    </div>
  );
}

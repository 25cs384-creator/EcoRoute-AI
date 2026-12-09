import React, { useEffect, useState } from "react";
import { Play, Pause, Radio, Navigation } from "lucide-react";
import EcoMap from "../components/EcoMap";

export default function LiveTrackingView({
  vehicles,
  requests,
  routesData,
  smartBins,
  incidents,
  onSimulateGps,
}) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(null);
  const [autoStream, setAutoStream] = useState(false);

  useEffect(() => {
    if (!autoStream) return;
    const id = setInterval(() => {
      onSimulateGps();
    }, 3500);
    return () => clearInterval(id);
  }, [autoStream, onSimulateGps]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            <Radio className="w-3 h-3" /> Simulated GPS Telemetry
          </span>
          <h2 className="text-xl font-extrabold text-green-950 mt-1">Live Fleet &amp; Smart Bin Tracking</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedVehicleId && (
            <button
              onClick={() => setSelectedVehicleId(null)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer"
            >
              Show All Vehicles
            </button>
          )}
          <button
            onClick={onSimulateGps}
            className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-600" /> Step GPS Tick
          </button>
          <button
            onClick={() => setAutoStream((s) => !s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              autoStream ? "bg-amber-500 text-white" : "bg-emerald-600 text-white"
            }`}
          >
            {autoStream ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoStream ? "Pause Live Simulation" : "Start Live GPS Stream"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <EcoMap
            vehicles={vehicles}
            requests={requests}
            routes={routesData?.routes || []}
            smartBins={smartBins}
            incidents={incidents}
            unloadingFacility={routesData?.unloading_facility}
            selectedVehicleId={selectedVehicleId}
            onSelectVehicle={(v) => setSelectedVehicleId(v.id)}
            height="500px"
          />
        </div>

        <div className="xl:col-span-4 space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {vehicles.map((v) => (
            <div
              key={v.id}
              onClick={() => setSelectedVehicleId(selectedVehicleId === v.id ? null : v.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all bg-white ${
                selectedVehicleId === v.id ? "border-emerald-500 ring-2 ring-emerald-100" : "border-slate-200 hover:border-emerald-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-green-950">{v.id} · {v.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {v.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mb-2">
                {v.vehicle_type} · Driver: {v.driver_name}
              </div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span>Load: <b>{v.current_load_kg} kg</b> / {v.max_capacity_kg} kg</span>
                <span className="font-bold text-emerald-700">{v.available_capacity_kg} kg free</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${v.utilization_pct >= 90 ? "bg-red-500" : "bg-emerald-500"}`}
                  style={{ width: `${Math.min(100, v.utilization_pct)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>GPS: {v.current_lat.toFixed(4)}, {v.current_lng.toFixed(4)}</span>
                <span>{v.assigned_request_ids.length} active stops</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

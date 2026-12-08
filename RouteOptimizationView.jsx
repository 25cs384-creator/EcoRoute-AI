import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Navigation, RefreshCw, Route } from "lucide-react";
import EcoMap from "../components/EcoMap";
import { api } from "../api";

export default function RouteOptimizationView({
  vehicles,
  requests,
  routesData,
  incidents,
  onRefresh,
}) {
  const routes = routesData?.routes || [];
  const [selectedVehicleId, setSelectedVehicleId] = useState(routes[0]?.vehicle_id || null);
  const [showPrevious, setShowPrevious] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);

  const [incidentForm, setIncidentForm] = useState({
    issue_type: "Roadblock",
    severity: "Critical",
    area_zone: "Indiranagar",
    lat: 12.976,
    lng: 77.634,
    description: "Water main repair blocking primary lane; dynamic detour required.",
    traffic_multiplier: 1.9,
  });

  const activeRoute = routes.find((r) => r.vehicle_id === selectedVehicleId) || routes[0] || null;

  const handleRecalculateAll = async () => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await api.recalculateAll();
      setBanner(
        `AI Optimization Complete: Assigned ${res.newly_assigned.length} pending request(s) and recalculated ${res.affected_vehicles.length} vehicle route(s).`
      );
      await onRefresh();
    } catch (err) {
      setBanner(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReportIncident = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.createIncident({
        ...incidentForm,
        lat: Number(incidentForm.lat),
        lng: Number(incidentForm.lng),
        traffic_multiplier: Number(incidentForm.traffic_multiplier),
      });
      setBanner(
        `Reported ${incidentForm.issue_type} in ${incidentForm.area_zone}. Dynamically recalculated routes for: ${
          res.affected_vehicles.join(", ") || "active fleet"
        }`
      );
      await onRefresh();
    } catch (err) {
      setBanner(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResolveIncident = async (id) => {
    setBusy(true);
    try {
      await api.resolveIncident(id);
      setBanner("Incident resolved and active routes re-optimized.");
      await onRefresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            Features 4 &amp; 5 · Dynamic Route Optimization &amp; Real-Time Updates
          </span>
          <h2 className="text-xl font-extrabold text-green-950 mt-1">
            AI Route Optimization &amp; Recalculation Studio
          </h2>
          <p className="text-xs text-slate-500">
            Compares Previous vs. Updated Routes when new requests, traffic jams, or roadblocks occur
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={showPrevious}
              onChange={(e) => setShowPrevious(e.target.checked)}
            />
            Show Previous Route Comparison
          </label>
          <button
            onClick={handleRecalculateAll}
            disabled={busy}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} /> Recalculate All Routes
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-emerald-950">
          {banner}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Map + Route Selector */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedVehicleId(null)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  selectedVehicleId === null ? "bg-green-950 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                All Active Routes ({routes.length})
              </button>
              {routes.map((r) => (
                <button
                  key={r.vehicle_id}
                  onClick={() => setSelectedVehicleId(r.vehicle_id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    selectedVehicleId === r.vehicle_id ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {r.vehicle_id} (v{r.version}) · {r.total_distance_km} km
                </button>
              ))}
            </div>

            <EcoMap
              vehicles={vehicles}
              requests={requests}
              routes={routes}
              incidents={incidents}
              unloadingFacility={routesData?.unloading_facility}
              selectedVehicleId={selectedVehicleId}
              showPreviousRoutes={showPrevious}
              height="420px"
            />
          </div>

          {/* Selected Route Waypoint Sequence */}
          {activeRoute && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <Route className="w-5 h-5 text-emerald-600" />
                    Route Sequence: {activeRoute.vehicle_id} (Version {activeRoute.version})
                  </h3>
                  <p className="text-xs text-slate-500">{activeRoute.recalculation_reason}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                    Optimized: {activeRoute.total_distance_km} km ({activeRoute.estimated_duration_min} min)
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    Conventional: {activeRoute.conventional_distance_km} km (-{activeRoute.distance_saved_km} km saved)
                  </span>
                  {activeRoute.previous_distance_km != null && (
                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 font-semibold border border-amber-200">
                      Prev Route: {activeRoute.previous_distance_km} km
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {activeRoute.waypoints.map((wp) => (
                  <div
                    key={wp.request_id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
                        {wp.sequence}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">
                          {wp.request_id} · {wp.waste_type} ({wp.quantity_kg} kg) · Priority: {wp.priority}
                        </div>
                        <div className="text-slate-600">{wp.address} ({wp.area_zone})</div>
                      </div>
                    </div>
                    <div className="text-right space-y-0.5">
                      <div className="font-semibold text-slate-800">
                        Leg: {wp.leg_distance_km} km · ETA: {wp.eta_min} min
                      </div>
                      <div className="text-slate-500">
                        Traffic {wp.traffic_factor}x ({wp.road_condition}) · Free Cap After: <b>{wp.remaining_capacity_after_kg} kg</b>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 flex items-center justify-between text-xs font-bold text-green-950">
                  <span>Final Destination: {activeRoute.unloading_point_name}</span>
                  <span>Traffic: {activeRoute.traffic_level} · Road: {activeRoute.road_condition}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Traffic & Road Condition Simulator */}
        <div className="xl:col-span-4 space-y-4">
          <form onSubmit={handleReportIncident} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Simulate Traffic / Roadblock Event
            </h3>
            <p className="text-xs text-slate-500">
              Inject a simulated road condition change to test dynamic route recalculation.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={incidentForm.issue_type}
                onChange={(e) => setIncidentForm({ ...incidentForm, issue_type: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option>Roadblock</option>
                <option>Traffic Jam</option>
                <option>Construction</option>
              </select>
              <select
                value={incidentForm.severity}
                onChange={(e) => setIncidentForm({ ...incidentForm, severity: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
            <input
              value={incidentForm.area_zone}
              onChange={(e) => setIncidentForm({ ...incidentForm, area_zone: e.target.value })}
              placeholder="Area / Zone"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="number"
                step="0.0001"
                value={incidentForm.lat}
                onChange={(e) => setIncidentForm({ ...incidentForm, lat: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                type="number"
                step="0.0001"
                value={incidentForm.lng}
                onChange={(e) => setIncidentForm({ ...incidentForm, lng: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <textarea
              rows={2}
              value={incidentForm.description}
              onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              Inject Incident &amp; Recalculate Routes
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">Active Traffic &amp; Road Alerts</h3>
            {incidents.filter((i) => !i.is_resolved).length === 0 ? (
              <div className="text-xs text-slate-500">All corridors are currently clear.</div>
            ) : (
              incidents
                .filter((i) => !i.is_resolved)
                .map((inc) => (
                  <div key={inc.id} className="p-3 rounded-xl border border-red-200 bg-red-50/50 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-red-900">
                      <span>{inc.issue_type} · {inc.area_zone}</span>
                      <span>{inc.traffic_multiplier}x</span>
                    </div>
                    <div className="text-slate-700">{inc.description}</div>
                    <button
                      onClick={() => handleResolveIncident(inc.id)}
                      className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved &amp; Re-Optimize
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

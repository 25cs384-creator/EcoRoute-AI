import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, ExternalLink, Navigation, Truck, Wrench } from "lucide-react";
import EcoMap from "../components/EcoMap";
import StatusTimeline from "../components/StatusTimeline";
import { api } from "../api";

export default function CollectionManagementView({
  user,
  vehicles,
  requests,
  routesData,
  incidents,
  onRefresh,
}) {
  // If user is a driver, default to their assigned vehicle; otherwise allow picking any active vehicle
  const driverVehicle =
    vehicles.find((v) => v.driver_id === user?.id || v.driver_name === user?.full_name) ||
    vehicles.find((v) => v.assigned_request_ids.length > 0) ||
    vehicles[0];

  const [selectedVehicleId, setSelectedVehicleId] = useState(driverVehicle?.id || "VEH-101");
  const [collectedQtyById, setCollectedQtyById] = useState({});
  const [issueText, setIssueText] = useState("");
  const [issueType, setIssueType] = useState("Roadblock");
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  const vehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const vehicleRoute = (routesData?.routes || []).find((r) => r.vehicle_id === vehicle?.id);
  const assignedRequests = requests.filter((r) => r.assigned_vehicle_id === vehicle?.id);

  const handleStatusChange = async (req, nextStatus) => {
    setBusy(true);
    setFeedback(null);
    try {
      const qty = collectedQtyById[req.id] ? Number(collectedQtyById[req.id]) : req.quantity_kg;
      await api.updateStatus(req.id, {
        status: nextStatus,
        collected_quantity_kg: nextStatus === "Collected" || nextStatus === "Completed" ? qty : undefined,
        notes: `Updated by ${user?.full_name || "Driver"} via Collection Console`,
      });
      setFeedback(`Updated ${req.id} to "${nextStatus}"`);
      await onRefresh();
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    if (!issueText.trim() || !vehicle) return;
    setBusy(true);
    try {
      if (issueType === "Vehicle Breakdown") {
        await api.updateVehicle(vehicle.id, { status: "Under Maintenance" });
        setFeedback(`Reported breakdown on ${vehicle.id}. AI Failover reassigned remaining requests!`);
      } else {
        await api.createIncident({
          issue_type: issueType,
          severity: "High",
          area_zone: assignedRequests[0]?.area_zone || "Central Corridor",
          lat: vehicle.current_lat,
          lng: vehicle.current_lng,
          vehicle_id: vehicle.id,
          description: issueText,
          traffic_multiplier: 1.75,
        });
        setFeedback(`Reported ${issueType}. Active route dynamically recalculated.`);
      }
      setIssueText("");
      await onRefresh();
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            {user?.role === "driver" ? "Driver Mobile Dashboard" : "Collection Operations & Team Coordination"}
          </span>
          <h2 className="text-xl font-extrabold text-green-950 mt-1">
            Active Vehicle Collection &amp; Route Execution
          </h2>
        </div>

        <select
          value={vehicle?.id || ""}
          onChange={(e) => setSelectedVehicleId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
        >
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.id} · {v.name} ({v.driver_name}) — [{v.status}]
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-medium text-emerald-950">
          {feedback}
        </div>
      )}

      {vehicle && (
        <>
          {/* Assigned Vehicle Summary Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">Assigned Vehicle</div>
              <div className="text-base font-extrabold text-green-950 mt-0.5 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-emerald-600" /> {vehicle.id} · {vehicle.name}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{vehicle.vehicle_type} ({vehicle.registration_number})</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">Current Load / Capacity</div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">
                {vehicle.current_load_kg} / {vehicle.max_capacity_kg} kg
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
                <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, vehicle.utilization_pct)}%` }} />
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">Available Capacity</div>
              <div className="text-base font-extrabold text-emerald-700 mt-0.5">
                {vehicle.available_capacity_kg} kg free
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Supports: {vehicle.compatible_waste_types.join(", ")}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500">Optimized Route Summary</div>
              <div className="text-base font-extrabold text-slate-900 mt-0.5">
                {vehicleRoute ? `${vehicleRoute.total_distance_km} km · ${vehicleRoute.estimated_duration_min} min` : "No active stops"}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Status: <b>{vehicle.status}</b></div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Interactive Route Map */}
            <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Interactive Driver Route Map</h3>
              <EcoMap
                vehicles={[vehicle]}
                requests={assignedRequests}
                routes={vehicleRoute ? [vehicleRoute] : []}
                incidents={incidents}
                unloadingFacility={routesData?.unloading_facility}
                selectedVehicleId={vehicle.id}
                height="380px"
              />
            </div>

            {/* Ordered Stop-by-Stop Checklist */}
            <div className="xl:col-span-6 space-y-3">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  Assigned Collection Points &amp; Sequence ({assignedRequests.length})
                </h3>
                {assignedRequests.length === 0 ? (
                  <div className="text-sm text-slate-500 py-4 text-center">
                    No requests currently assigned to {vehicle.id}.
                  </div>
                ) : (
                  assignedRequests.map((req) => {
                    const wp = vehicleRoute?.waypoints?.find((w) => w.request_id === req.id);
                    return (
                      <div key={req.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              {wp && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                                  Stop #{wp.sequence}
                                </span>
                              )}
                              <span className="font-extrabold text-green-950">{req.id}</span>
                              <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                                {req.priority}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-slate-800 mt-1">
                              {req.waste_type} · {req.quantity_kg} kg — {req.requester_name}
                            </div>
                            <div className="text-xs text-slate-600">{req.address} ({req.area_zone})</div>
                          </div>

                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${req.lat},${req.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1"
                          >
                            <Navigation className="w-3.5 h-3.5 text-emerald-600" /> Navigate <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>

                        <StatusTimeline status={req.status} />

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            type="number"
                            placeholder={`Collected kg (${req.quantity_kg})`}
                            value={collectedQtyById[req.id] ?? ""}
                            onChange={(e) =>
                              setCollectedQtyById({ ...collectedQtyById, [req.id]: e.target.value })
                            }
                            className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs w-40 bg-white"
                          />
                          {req.status === "Assigned" && (
                            <button
                              disabled={busy}
                              onClick={() => handleStatusChange(req, "En Route")}
                              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Start En Route
                            </button>
                          )}
                          {(req.status === "Assigned" || req.status === "En Route") && (
                            <button
                              disabled={busy}
                              onClick={() => handleStatusChange(req, "Collected")}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Mark Collected
                            </button>
                          )}
                          {req.status === "Collected" && (
                            <button
                              disabled={busy}
                              onClick={() => handleStatusChange(req, "Completed")}
                              className="px-3.5 py-1.5 rounded-xl bg-green-950 hover:bg-green-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Mark Completed
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Report Roadblock or Vehicle Problem */}
              <form onSubmit={handleReportIssue} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Report Roadblock or Vehicle Problem
                </h4>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                  >
                    <option>Roadblock</option>
                    <option>Traffic Jam</option>
                    <option>Vehicle Breakdown</option>
                  </select>
                  <input
                    required
                    value={issueText}
                    onChange={(e) => setIssueText(e.target.value)}
                    placeholder="Describe road closure, traffic jam, or vehicle issue..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" /> Report &amp; Reroute
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

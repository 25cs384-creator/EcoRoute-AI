import React, { useEffect, useState } from "react";
import { CheckCircle2, Cpu, ShieldAlert, Sparkles, Truck, XCircle } from "lucide-react";
import { api } from "../api";

export default function AIAssignmentView({
  requests,
  vehicles,
  initialRequestId,
  onRefresh,
}) {
  const [selectedReqId, setSelectedReqId] = useState(
    initialRequestId || requests.find((r) => r.status === "Pending")?.id || requests[0]?.id || ""
  );
  const [evaluation, setEvaluation] = useState(null);
  const [overrideVehicleId, setOverrideVehicleId] = useState("");
  const [overrideReason, setOverrideReason] = useState("Manual operational priority override");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (initialRequestId) setSelectedReqId(initialRequestId);
  }, [initialRequestId]);

  const loadEvaluation = async (rid) => {
    if (!rid) return;
    setLoading(true);
    setMessage(null);
    try {
      const data = await api.evaluateAi(rid);
      setEvaluation(data);
      if (data.selected) {
        setOverrideVehicleId(data.selected.vehicle_id);
      }
    } catch (err) {
      setMessage({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedReqId) loadEvaluation(selectedReqId);
  }, [selectedReqId]);

  const selectedReq = requests.find((r) => r.id === selectedReqId);

  const handleConfirmAiAssign = async () => {
    if (!selectedReqId) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await api.assignAi(selectedReqId);
      setMessage({
        type: res.ai_assignment?.assigned ? "success" : "error",
        message: res.ai_assignment?.assigned
          ? `AI Assigned ${selectedReqId} -> ${res.ai_assignment.vehicle_id}. Route ${
              res.ai_assignment.recalculated ? "dynamically recalculated" : "generated"
            }!`
          : res.ai_assignment?.evaluation?.summary || "No suitable vehicle available",
      });
      await onRefresh();
      await loadEvaluation(selectedReqId);
    } catch (err) {
      setMessage({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleManualOverride = async () => {
    if (!selectedReqId || !overrideVehicleId) return;
    setLoading(true);
    setMessage(null);
    try {
      await api.assignManual(selectedReqId, {
        vehicle_id: overrideVehicleId,
        reason: overrideReason,
      });
      setMessage({
        type: "success",
        message: `Manual Override Applied: ${selectedReqId} assigned to ${overrideVehicleId} and route recalculated.`,
      });
      await onRefresh();
      await loadEvaluation(selectedReqId);
    } catch (err) {
      setMessage({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            Feature 3 · AI Smart Vehicle Assignment
          </span>
          <h2 className="text-xl font-extrabold text-green-950 mt-1">
            Nearest Suitable Vehicle Selection &amp; Constraint Inspector
          </h2>
          <p className="text-xs text-slate-500">
            Evaluates location, available capacity, current load, vehicle type compatibility, priority, active stops &amp; traffic
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedReqId}
            onChange={(e) => setSelectedReqId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
          >
            {requests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.id} · {r.waste_type} ({r.quantity_kg} kg) · [{r.status}]
              </option>
            ))}
          </select>
          <button
            onClick={handleConfirmAiAssign}
            disabled={loading || !selectedReqId}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Execute AI Assignment
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {message.message}
        </div>
      )}

      {selectedReq && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs text-emerald-300 font-bold uppercase">Target Request Details</div>
            <div className="text-base font-bold">
              {selectedReq.id} — {selectedReq.requester_name} ({selectedReq.area_zone})
            </div>
            <div className="text-xs text-slate-300">{selectedReq.address}</div>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="bg-white/10 px-3 py-2 rounded-xl">
              Waste Type: <b>{selectedReq.waste_type}</b>
            </div>
            <div className="bg-white/10 px-3 py-2 rounded-xl">
              Quantity: <b>{selectedReq.quantity_kg} kg</b>
            </div>
            <div className="bg-white/10 px-3 py-2 rounded-xl">
              Priority: <b>{selectedReq.priority}</b>
            </div>
            <div className="bg-white/10 px-3 py-2 rounded-xl">
              Current Vehicle: <b>{selectedReq.assigned_vehicle_id || "Pending"}</b>
            </div>
          </div>
        </div>
      )}

      {evaluation && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Selected Vehicle Result */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-green-950 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-600" /> AI Recommended Vehicle
              </h3>
              {evaluation.selected && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Best Suitability Score
                </span>
              )}
            </div>

            {evaluation.selected ? (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-lg font-extrabold text-green-950">
                      {evaluation.selected.vehicle_id} · {evaluation.selected.vehicle_name}
                    </div>
                    <Truck className="w-5 h-5 text-emerald-700" />
                  </div>
                  <div className="text-xs text-emerald-900 font-medium">
                    Type: {evaluation.selected.vehicle_type} · Fuel: {evaluation.selected.fuel_type} · Driver:{" "}
                    {evaluation.selected.driver_name}
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-slate-500">Distance to Point</div>
                      <div className="font-bold text-slate-900">{evaluation.selected.distance_km} km</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-slate-500">Available Capacity</div>
                      <div className="font-bold text-emerald-700">{evaluation.selected.available_capacity_kg} kg</div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-slate-500">Current Load</div>
                      <div className="font-bold text-slate-900">
                        {evaluation.selected.current_load_kg} / {evaluation.selected.max_capacity_kg} kg
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-emerald-100">
                      <div className="text-slate-500">AI Cost Score</div>
                      <div className="font-bold text-slate-900">{evaluation.selected.composite_cost}</div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <b className="text-green-950">Reason for Selection:</b> {evaluation.summary}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                {evaluation.summary}
              </div>
            )}

            {/* Manual Override Panel */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Administrator Manual Override (Constraints Enforced)
              </div>
              <select
                value={overrideVehicleId}
                onChange={(e) => setOverrideVehicleId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Select vehicle...</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id} ({v.vehicle_type}) · {v.available_capacity_kg} kg free · [{v.status}]
                  </option>
                ))}
              </select>
              <input
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason for manual override"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
              <button
                onClick={handleManualOverride}
                disabled={loading || !overrideVehicleId}
                className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Apply Manual Override
              </button>
            </div>
          </div>

          {/* Why Other Vehicles Were Not Selected */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900">
              Fleet Evaluation Audit: Why Other Vehicles Were Not Selected
            </h3>

            {(evaluation.alternatives || []).length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold text-amber-700 uppercase">
                  Eligible Alternatives (Higher Composite Route Cost)
                </div>
                {evaluation.alternatives.map((alt) => (
                  <div key={alt.vehicle_id} className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 text-xs flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {alt.vehicle_id} ({alt.vehicle_type}) · {alt.distance_km} km · {alt.available_capacity_kg} kg free
                      </div>
                      <div className="text-slate-600 mt-0.5">{alt.reason}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-bold text-red-700 uppercase">
                Excluded Vehicles (Constraint Violation / Unavailable)
              </div>
              {(evaluation.rejected || []).length === 0 ? (
                <div className="text-xs text-slate-500">No vehicles failed hard constraints.</div>
              ) : (
                evaluation.rejected.map((rej) => (
                  <div key={rej.vehicle_id} className="p-3 rounded-xl border border-red-200 bg-red-50/50 text-xs flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-slate-900">
                        {rej.vehicle_id} ({rej.vehicle_type}) · Status: {rej.status} · {rej.distance_km} km
                      </div>
                      <div className="text-red-800 mt-0.5">{rej.reason}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

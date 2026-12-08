import React, { useState } from "react";
import { MapPin, Plus, Radio, Search, Sparkles } from "lucide-react";
import EcoMap from "../components/EcoMap";
import StatusTimeline from "../components/StatusTimeline";
import { api } from "../api";

const ZONE_PRESETS = [
  { name: "Indiranagar", lat: 12.9784, lng: 77.6408, address: "100 Feet Road, Indiranagar" },
  { name: "Koramangala", lat: 12.9352, lng: 77.6245, address: "80 Feet Road, 4th Block, Koramangala" },
  { name: "MG Road", lat: 12.9756, lng: 77.6066, address: "Church Street, MG Road" },
  { name: "HSR Layout", lat: 12.9121, lng: 77.6446, address: "27th Main, Sector 1, HSR Layout" },
  { name: "Jayanagar", lat: 12.9298, lng: 77.5844, address: "11th Main, 4th Block, Jayanagar" },
  { name: "Whitefield", lat: 12.9698, lng: 77.721, address: "ITPL Main Road, Whitefield" },
];

export default function WasteRequestsView({
  user,
  requests,
  vehicles,
  smartBins,
  onRefresh,
  onInspectAi,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [wasteFilter, setWasteFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);

  const [form, setForm] = useState({
    requester_name: user?.full_name || "",
    source_type: user?.role === "household" ? "Household" : "Business",
    area_zone: "Indiranagar",
    address: "12th Main Road, Indiranagar",
    lat: 12.9735,
    lng: 77.6382,
    waste_type: "Organic",
    quantity_kg: 180,
    priority: "High",
    notes: "",
    auto_assign: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = requests.filter((r) => {
    if (user?.role === "household" && r.requester_id && r.requester_id !== user.id && r.requester_name !== user.full_name) {
      // Show citizen's own + sample demo requests or let them filter; keep all visible if searched
    }
    if (statusFilter !== "All" && r.status !== statusFilter) return false;
    if (wasteFilter !== "All" && r.waste_type !== wasteFilter) return false;
    if (priorityFilter !== "All" && r.priority !== priorityFilter) return false;
    if (search.trim()) {
      const s = search.toLowerCase();
      return (
        r.id.toLowerCase().includes(s) ||
        r.address.toLowerCase().includes(s) ||
        r.area_zone.toLowerCase().includes(s) ||
        r.requester_name.toLowerCase().includes(s) ||
        (r.assigned_vehicle_id || "").toLowerCase().includes(s) ||
        (r.assigned_driver_name || "").toLowerCase().includes(s)
      );
    }
    return true;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.createRequest({
        ...form,
        quantity_kg: Number(form.quantity_kg),
        lat: Number(form.lat),
        lng: Number(form.lng),
      });
      setFeedback({
        type: "success",
        message: res.ai_assignment?.assigned
          ? `Created ${res.request.id} and AI-assigned to ${res.ai_assignment.vehicle_id}! ${
              res.ai_assignment.recalculated ? "Active route dynamically recalculated." : ""
            }`
          : `Created ${res.request.id} (Pending vehicle assignment).`,
      });
      await onRefresh();
      setExpandedId(res.request.id);
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSmartBinPing = async (binId) => {
    setSubmitting(true);
    try {
      const res = await api.simulateSmartBinPing({ bin_id: binId, fill_level_pct: 91 });
      setFeedback({
        type: "success",
        message: res.request
          ? `IoT Smart Bin ${res.bin_id} triggered ${res.request.id} -> Assigned to ${res.request.assigned_vehicle_id || "Pending"}`
          : `Smart Bin ${res.bin_id} telemetry updated (${res.fill_level_pct}%).`,
      });
      await onRefresh();
    } catch (err) {
      setFeedback({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* New Waste Request Form + Interactive Map Picker */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <form
          onSubmit={handleCreate}
          className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-green-950 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-600" /> Submit Waste Collection Request
              </h3>
              <p className="text-xs text-slate-500">
                Supports Households, Businesses, Smart Bins &amp; Municipal Systems
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Requester Name / Entity</label>
              <input
                required
                value={form.requester_name}
                onChange={(e) => setForm({ ...form, requester_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Request Source</label>
              <select
                value={form.source_type}
                onChange={(e) => setForm({ ...form, source_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Household</option>
                <option>Business</option>
                <option>Smart Bin</option>
                <option>Municipal System</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Waste Category</label>
              <select
                value={form.waste_type}
                onChange={(e) => setForm({ ...form, waste_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Organic</option>
                <option>Recyclable</option>
                <option>General</option>
                <option>E-Waste</option>
                <option>Hazardous</option>
                <option>Construction</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Waste Quantity (kg)</label>
              <input
                type="number"
                min="1"
                max="5000"
                required
                value={form.quantity_kg}
                onChange={(e) => setForm({ ...form, quantity_kg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Area / Zone</label>
              <select
                value={form.area_zone}
                onChange={(e) => {
                  const preset = ZONE_PRESETS.find((z) => z.name === e.target.value);
                  setForm({
                    ...form,
                    area_zone: e.target.value,
                    lat: preset ? preset.lat : form.lat,
                    lng: preset ? preset.lng : form.lng,
                    address: preset ? preset.address : form.address,
                  });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {ZONE_PRESETS.map((z) => (
                  <option key={z.name}>{z.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Address</label>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Latitude (Click map to pick)</label>
              <input
                type="number"
                step="0.00001"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Longitude</label>
              <input
                type="number"
                step="0.00001"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-slate-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Additional Instructions</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Gate code, segregation notes, access timing..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.auto_assign}
              onChange={(e) => setForm({ ...form, auto_assign: e.target.checked })}
              className="rounded text-emerald-600"
            />
            Automatically trigger AI Smart Vehicle Assignment &amp; Dynamic Route Recalculation
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            {submitting ? "Submitting & Optimizing..." : "Submit Waste Collection Request"}
          </button>
        </form>

        {/* Map Location Picker + Smart Bin Simulator */}
        <div className="xl:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-600" /> Click Anywhere on Map to Set Pickup Coordinates
              </div>
              <span className="text-[11px] font-mono bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded">
                {form.lat}, {form.lng}
              </span>
            </div>
            <EcoMap
              vehicles={vehicles}
              requests={requests}
              smartBins={smartBins}
              pickLocationMode
              pickedLocation={{ lat: Number(form.lat), lng: Number(form.lng) }}
              onPickLocation={(loc) => setForm((f) => ({ ...f, lat: loc.lat, lng: loc.lng }))}
              height="275px"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-emerald-600" /> Smart Bin IoT Integration (Simulated Feed)
              </h4>
              <span className="text-[11px] text-slate-500">Auto-triggers request at ≥80% fill</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {smartBins.slice(0, 4).map((b) => (
                <div key={b.id} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-800">{b.id} · {b.area_zone}</div>
                    <div className="text-[11px] text-slate-500">{b.waste_type} · Fill: <b>{b.fill_level_pct}%</b></div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSmartBinPing(b.id)}
                    className="px-2.5 py-1.5 bg-green-950 hover:bg-green-900 text-white text-[11px] font-semibold rounded-lg cursor-pointer shrink-0"
                  >
                    Simulate Full
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filtering + Request Tracking List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-900">
            All Waste Collection Requests ({filtered.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, address, vehicle, driver..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-sm w-60"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">Status: All</option>
              <option>Pending</option>
              <option>Assigned</option>
              <option>En Route</option>
              <option>Collected</option>
              <option>Completed</option>
            </select>
            <select
              value={wasteFilter}
              onChange={(e) => setWasteFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">Waste: All</option>
              <option>Organic</option>
              <option>Recyclable</option>
              <option>General</option>
              <option>E-Waste</option>
              <option>Hazardous</option>
              <option>Construction</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="All">Priority: All</option>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((r) => {
            const expanded = expandedId === r.id;
            return (
              <div key={r.id} className="border border-slate-200 rounded-2xl p-4 hover:border-emerald-300 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-green-950">{r.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                        {r.source_type}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                        {r.waste_type} · {r.quantity_kg} kg
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                          r.priority === "Critical"
                            ? "bg-red-100 text-red-700"
                            : r.priority === "High"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {r.priority}
                      </span>
                    </div>
                    <div className="text-sm text-slate-700">
                      <b>{r.requester_name}</b> · {r.address} ({r.area_zone})
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                      Vehicle: <b>{r.assigned_vehicle_id || "Unassigned"}</b>
                    </span>
                    {onInspectAi && (
                      <button
                        onClick={() => onInspectAi(r.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> AI Match
                      </button>
                    )}
                    <button
                      onClick={() => setExpandedId(expanded ? null : r.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                    >
                      {expanded ? "Hide Timeline" : "Track Timeline"}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    <StatusTimeline status={r.status} />
                    {r.assignment_reason?.summary && (
                      <div className="text-xs bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-emerald-950">
                        <b>AI Assignment Rationale:</b> {r.assignment_reason.summary}
                      </div>
                    )}
                    <div className="text-xs text-slate-600 space-y-1">
                      <div className="font-bold text-slate-800">Collection History:</div>
                      {(r.history || []).map((h, i) => (
                        <div key={i} className="flex flex-wrap gap-2">
                          <span className="font-semibold text-emerald-700">[{h.status}]</span>
                          <span>{h.updated_by}:</span>
                          <span className="text-slate-500">{h.notes}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

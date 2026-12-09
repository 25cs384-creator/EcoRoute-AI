import React, { useState } from "react";
import { Edit3, Plus, Truck, X } from "lucide-react";
import EcoMap from "../components/EcoMap";
import { api } from "../api";

const WASTE_OPTIONS = ["General", "Organic", "Recyclable", "E-Waste", "Hazardous", "Construction"];
const STATUS_OPTIONS = [
  "Available",
  "Assigned",
  "En Route",
  "Collecting",
  "Capacity Full",
  "Under Maintenance",
  "Offline",
];

export default function FleetManagementView({ vehicles, requests, routesData, onRefresh }) {
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState(null);

  const [newVeh, setNewVeh] = useState({
    registration_number: "KA-01-ER-7077",
    name: "EcoSprinter EV 07",
    vehicle_type: "Electric Mini-Loader",
    compatible_waste_types: ["Recyclable", "Organic"],
    max_capacity_kg: 1200,
    current_load_kg: 0,
    current_lat: 12.956,
    current_lng: 77.612,
    status: "Available",
    driver_name: "Ramesh Kulkarni",
    fuel_type: "Electric",
    fuel_efficiency_km_per_l: 14.0,
  });

  const filtered = vehicles.filter((v) => statusFilter === "All" || v.status === statusFilter);

  const toggleWaste = (list, type) =>
    list.includes(type) ? list.filter((x) => x !== type) : [...list, type];

  const handleAdd = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.createVehicle({
        ...newVeh,
        max_capacity_kg: Number(newVeh.max_capacity_kg),
        current_load_kg: Number(newVeh.current_load_kg),
      });
      setShowAdd(false);
      setMsg({ type: "success", message: `Added vehicle ${newVeh.name} to municipal fleet.` });
      await onRefresh();
    } catch (err) {
      setMsg({ type: "error", message: err.message });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.updateVehicle(editing.id, {
        name: editing.name,
        vehicle_type: editing.vehicle_type,
        compatible_waste_types: editing.compatible_waste_types,
        max_capacity_kg: Number(editing.max_capacity_kg),
        current_load_kg: Number(editing.current_load_kg),
        status: editing.status,
        driver_name: editing.driver_name,
      });
      setEditing(null);
      setMsg({
        type: "success",
        message:
          res.reassigned_vehicles?.length > 0
            ? `Updated ${res.vehicle.id}. Failover AI reassigned active requests to ${res.reassigned_vehicles.join(", ")}!`
            : `Updated ${res.vehicle.id} successfully.`,
      });
      await onRefresh();
    } catch (err) {
      setMsg({ type: "error", message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-green-950">Multi-Vehicle Fleet Management</h2>
          <p className="text-xs text-slate-500">
            Monitor capacities, waste compatibility, drivers, and trigger AI failover on vehicle maintenance
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
          >
            <option value="All">Status: All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Register Vehicle
          </button>
        </div>
      </div>

      {msg && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium ${
            msg.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {msg.message}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <EcoMap
          vehicles={filtered}
          requests={requests}
          routes={routesData?.routes || []}
          unloadingFacility={routesData?.unloading_facility}
          height="320px"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3.5">Vehicle</th>
              <th className="p-3.5">Type &amp; Fuel</th>
              <th className="p-3.5">Compatible Waste</th>
              <th className="p-3.5">Load / Capacity</th>
              <th className="p-3.5">Driver</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/70">
                <td className="p-3.5">
                  <div className="font-bold text-green-950">{v.id} · {v.name}</div>
                  <div className="text-xs text-slate-500">{v.registration_number}</div>
                </td>
                <td className="p-3.5">
                  <div className="font-medium text-slate-800">{v.vehicle_type}</div>
                  <div className="text-xs text-slate-500">{v.fuel_type} ({v.fuel_efficiency_km_per_l} km/u)</div>
                </td>
                <td className="p-3.5">
                  <div className="flex flex-wrap gap-1">
                    {v.compatible_waste_types.map((t) => (
                      <span key={t} className="px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-[11px] font-semibold">
                        {t}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-bold text-slate-900">
                    {v.current_load_kg} / {v.max_capacity_kg} kg
                  </div>
                  <div className="w-28 h-2 bg-slate-200 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full ${v.utilization_pct >= 90 ? "bg-red-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min(100, v.utilization_pct)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{v.available_capacity_kg} kg free</div>
                </td>
                <td className="p-3.5 text-slate-700 font-medium">{v.driver_name}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      v.status === "Available"
                        ? "bg-emerald-100 text-emerald-800"
                        : v.status === "Under Maintenance" || v.status === "Offline"
                        ? "bg-red-100 text-red-700"
                        : v.status === "Capacity Full"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {v.status}
                  </span>
                </td>
                <td className="p-3.5">
                  <button
                    onClick={() => setEditing({ ...v })}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Vehicle Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleAdd} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-green-950 flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" /> Register New Collection Vehicle
              </h3>
              <button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Vehicle Name"
                value={newVeh.name}
                onChange={(e) => setNewVeh({ ...newVeh, name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                placeholder="Registration No."
                value={newVeh.registration_number}
                onChange={(e) => setNewVeh({ ...newVeh, registration_number: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                placeholder="Vehicle Type"
                value={newVeh.vehicle_type}
                onChange={(e) => setNewVeh({ ...newVeh, vehicle_type: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                required
                type="number"
                placeholder="Max Capacity (kg)"
                value={newVeh.max_capacity_kg}
                onChange={(e) => setNewVeh({ ...newVeh, max_capacity_kg: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <input
                placeholder="Driver Name"
                value={newVeh.driver_name}
                onChange={(e) => setNewVeh({ ...newVeh, driver_name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300"
              />
              <select
                value={newVeh.fuel_type}
                onChange={(e) => setNewVeh({ ...newVeh, fuel_type: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                <option>Diesel</option>
                <option>CNG</option>
                <option>Electric</option>
              </select>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-700 mb-1.5">Compatible Waste Types</div>
              <div className="flex flex-wrap gap-2">
                {WASTE_OPTIONS.map((w) => (
                  <button
                    type="button"
                    key={w}
                    onClick={() =>
                      setNewVeh({ ...newVeh, compatible_waste_types: toggleWaste(newVeh.compatible_waste_types, w) })
                    }
                    className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      newVeh.compatible_waste_types.includes(w)
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 text-slate-600 border-slate-300"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white font-bold rounded-xl cursor-pointer">
              Add Vehicle to Fleet
            </button>
          </form>
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-green-950">Manage {editing.id}</h3>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="text-xs font-bold text-slate-600">Status (Triggers Failover if Maintenance)</label>
                <select
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Driver Name</label>
                <input
                  value={editing.driver_name}
                  onChange={(e) => setEditing({ ...editing, driver_name: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Current Load (kg)</label>
                <input
                  type="number"
                  value={editing.current_load_kg}
                  onChange={(e) => setEditing({ ...editing, current_load_kg: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600">Max Capacity (kg)</label>
                <input
                  type="number"
                  value={editing.max_capacity_kg}
                  onChange={(e) => setEditing({ ...editing, max_capacity_kg: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white font-bold rounded-xl cursor-pointer">
              Save Vehicle Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

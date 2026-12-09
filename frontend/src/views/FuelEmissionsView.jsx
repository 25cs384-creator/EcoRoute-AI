import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Fuel, IndianRupee, Leaf, Route, Info } from "lucide-react";

export default function FuelEmissionsView({ fuelData }) {
  if (!fuelData) return null;
  const { summary, assumptions, vehicle_reports, route_reports, weekly_trend, monthly_trend } = fuelData;

  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-950">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold">Transparent Estimation &amp; Simulation Model ({assumptions.label})</div>
          <div className="mt-0.5">
            Road tortuosity: <b>{assumptions.road_tortuosity_factor}x</b> · Fuel benchmark:{" "}
            <b>₹{assumptions.fuel_benchmark_inr_per_l}/L</b> · Emission factors: Diesel{" "}
            <b>{assumptions.emission_factors_kg_co2_per_unit.Diesel} kg CO2/L</b>, CNG{" "}
            <b>{assumptions.emission_factors_kg_co2_per_unit.CNG} kg CO2/unit</b>, Electric{" "}
            <b>{assumptions.emission_factors_kg_co2_per_unit.Electric} kg CO2/unit</b> · Baseline:{" "}
            {assumptions.conventional_baseline}.
          </div>
        </div>
      </div>

      {/* Top Impact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Avoided Unnecessary Travel</span>
            <Route className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-green-950 mt-1">{summary.avoided_distance_km} km</div>
          <div className="text-xs text-emerald-700 font-semibold mt-0.5">
            {summary.distance_reduction_pct}% distance reduction vs. conventional
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Estimated Fuel Saved</span>
            <Fuel className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{summary.estimated_fuel_saved_l} L</div>
          <div className="text-xs text-slate-500 mt-0.5">
            Total fuel consumed: {summary.estimated_fuel_used_l} L
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Potential CO2 Reduction</span>
            <Leaf className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{summary.estimated_co2_reduced_kg} kg</div>
          <div className="text-xs text-slate-500 mt-0.5">
            Current emissions: {summary.estimated_co2_emitted_kg} kg CO2
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Operating Cost Savings</span>
            <IndianRupee className="w-4 h-4 text-green-800" />
          </div>
          <div className="text-2xl font-extrabold text-green-950 mt-1">
            ₹{summary.estimated_operating_cost_saved_inr}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Fuel savings: ₹{summary.estimated_fuel_cost_saved_inr} + maintenance
          </div>
        </div>
      </div>

      {/* Weekly & Monthly Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-3">
            Weekly Conventional vs. Optimized Route Distance (km)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="conventional_km" name="Conventional Fixed Route (km)" fill="#94a3b8" radius={[5, 5, 0, 0]} />
                <Bar dataKey="optimized_km" name="EcoRoute AI Optimized (km)" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-3">
            Monthly CO2 Reduction (kg) &amp; Cost Savings Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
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

      {/* Vehicle-wise Fuel & CO2 Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm">
          Vehicle-Wise Fuel, Distance &amp; CO2 Report
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase">
            <tr>
              <th className="p-3">Vehicle</th>
              <th className="p-3">Fuel Type</th>
              <th className="p-3">Optimized km</th>
              <th className="p-3">Conventional km</th>
              <th className="p-3">Avoided km</th>
              <th className="p-3">Fuel Used / Saved</th>
              <th className="p-3">CO2 Reduced</th>
              <th className="p-3">Savings (INR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicle_reports.map((vr) => (
              <tr key={vr.vehicle_id}>
                <td className="p-3 font-bold text-green-950">{vr.vehicle_id} · {vr.vehicle_name}</td>
                <td className="p-3">{vr.fuel_type}</td>
                <td className="p-3 font-semibold">{vr.optimized_km} km</td>
                <td className="p-3 text-slate-500">{vr.conventional_km} km</td>
                <td className="p-3 text-emerald-700 font-bold">-{vr.avoided_km} km</td>
                <td className="p-3">{vr.fuel_used_l} L / <b className="text-emerald-700">-{vr.fuel_saved_l} L</b></td>
                <td className="p-3 font-bold text-emerald-700">{vr.co2_reduced_kg} kg</td>
                <td className="p-3 font-bold">₹{vr.cost_saved_inr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Route-wise Report */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm">
          Active Route-Wise Optimization Report
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase">
            <tr>
              <th className="p-3">Vehicle / Version</th>
              <th className="p-3">Stops</th>
              <th className="p-3">Optimized km</th>
              <th className="p-3">Conventional km</th>
              <th className="p-3">ETA</th>
              <th className="p-3">Fuel Saved</th>
              <th className="p-3">CO2 Reduced</th>
              <th className="p-3">Traffic</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {route_reports.map((rr) => (
              <tr key={rr.route_id}>
                <td className="p-3 font-bold text-green-950">{rr.vehicle_id} (v{rr.version})</td>
                <td className="p-3">{rr.stops_count}</td>
                <td className="p-3 font-semibold">{rr.optimized_km} km</td>
                <td className="p-3 text-slate-500">{rr.conventional_km} km</td>
                <td className="p-3">{rr.estimated_duration_min} min</td>
                <td className="p-3 text-emerald-700 font-bold">{rr.fuel_saved_l} L</td>
                <td className="p-3 text-emerald-700 font-bold">{rr.co2_reduced_kg} kg</td>
                <td className="p-3">{rr.traffic_level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

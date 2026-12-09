import React, { useEffect, useState } from "react";
import { Download, FileText, Printer } from "lucide-react";
import { api, exportToCsv } from "../api";

const REPORT_TYPES = [
  { id: "waste_collection", label: "1. Waste Collection Report", desc: "All requests, sources, waste types, quantities & completion status" },
  { id: "vehicle_utilization", label: "2. Vehicle Utilization Report", desc: "Payload, max capacity & fleet utilization percentages" },
  { id: "vehicle_assignment", label: "3. Vehicle Assignment Report", desc: "AI-selected vehicles, drivers & assignment rationale" },
  { id: "route_optimization", label: "4. Route Optimization Report", desc: "Optimized vs. conventional route distances & ETAs" },
  { id: "fuel_consumption", label: "5. Fuel Consumption Report", desc: "Vehicle-wise fuel consumed and liters saved" },
  { id: "co2_emission", label: "6. CO2 Emission Report", desc: "Estimated CO2 emitted and CO2 reduction metrics" },
  { id: "collection_performance", label: "7. Collection Performance Report", desc: "Zone-wise throughput and collection turnaround" },
  { id: "operational_cost", label: "8. Operational Cost Report", desc: "Fuel & fleet operating cost savings (INR)" },
];

export default function ReportsView() {
  const [reportData, setReportData] = useState(null);
  const [activeType, setActiveType] = useState("waste_collection");

  useEffect(() => {
    api.getReportsSummary().then(setReportData).catch(console.error);
  }, []);

  if (!reportData) {
    return <div className="p-6 bg-white rounded-2xl border border-slate-200 text-sm">Loading reports...</div>;
  }

  const getRowsForReport = (type) => {
    switch (type) {
      case "waste_collection":
      case "collection_performance":
        return reportData.waste_collection_report.map((r) => ({
          Request_ID: r.id,
          Source: r.source_type,
          Requester: r.requester_name,
          Zone: r.area_zone,
          Waste_Type: r.waste_type,
          Quantity_kg: r.quantity_kg,
          Priority: r.priority,
          Status: r.status,
          Vehicle: r.assigned_vehicle_id || "Unassigned",
        }));
      case "vehicle_assignment":
        return reportData.waste_collection_report.map((r) => ({
          Request_ID: r.id,
          Waste_Type: r.waste_type,
          Quantity_kg: r.quantity_kg,
          Assigned_Vehicle: r.assigned_vehicle_id || "Pending",
          Driver: r.assigned_driver_name || "Pending",
          AI_Summary: r.assignment_reason?.summary || "Pending assignment",
        }));
      case "vehicle_utilization":
        return reportData.vehicle_utilization_report;
      case "route_optimization":
        return reportData.route_optimization_report;
      case "fuel_consumption":
      case "co2_emission":
      case "operational_cost":
        return reportData.vehicle_utilization_report.map((v) => ({
          Vehicle_ID: v.vehicle_id,
          Vehicle_Name: v.vehicle_name,
          Fuel_Type: v.fuel_type,
          Optimized_km: v.optimized_km,
          Avoided_km: v.avoided_km,
          Fuel_Used_L: v.fuel_used_l,
          Fuel_Saved_L: v.fuel_saved_l,
          CO2_Emitted_kg: v.co2_emitted_kg,
          CO2_Reduced_kg: v.co2_reduced_kg,
          Cost_Saved_INR: v.cost_saved_inr,
        }));
      default:
        return [];
    }
  };

  const rows = getRowsForReport(activeType);
  const cols = rows.length ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-green-950">Municipal Reports &amp; Export Center</h2>
          <p className="text-xs text-slate-500">{reportData.data_disclaimer}</p>
        </div>
        <div className="flex gap-2 no-print">
          <button
            onClick={() => exportToCsv(`ecoroute_${activeType}_report.csv`, rows)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            onClick={() => setActiveType(rt.id)}
            className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
              activeType === rt.id
                ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-100"
                : "bg-white border-slate-200 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs text-green-950 mb-1">
              <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{rt.label}</span>
            </div>
            <div className="text-[11px] text-slate-600">{rt.desc}</div>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-bold text-sm text-slate-900">
            {REPORT_TYPES.find((r) => r.id === activeType)?.label}
          </span>
          <span className="text-xs text-slate-500">Generated: {new Date(reportData.generated_at).toLocaleString()}</span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 text-slate-500 uppercase">
            <tr>
              {cols.map((c) => (
                <th key={c} className="p-3">{c.replaceAll("_", " ")}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                {cols.map((c) => (
                  <td key={c} className="p-3 text-slate-700 max-w-xs truncate">
                    {String(row[c] ?? "")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

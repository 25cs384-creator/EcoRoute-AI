import React from "react";
import { CheckCircle2, ArrowRight } from "lucide-react";

const WORKFLOW_STEPS = [
  { step: 1, title: "Waste Request", desc: "Household, business, smart bin, or municipal" },
  { step: 2, title: "Location & Details", desc: "Coordinates, waste type, quantity & priority" },
  { step: 3, title: "Available Vehicles", desc: "Retrieve active fleet & live locations" },
  { step: 4, title: "Capacity & Type Check", desc: "Verify compatibility, load & free space" },
  { step: 5, title: "Vehicle Assignment", desc: "AI picks nearest suitable vehicle" },
  { step: 6, title: "Route Optimization", desc: "Distance, traffic, roads & priority" },
  { step: 7, title: "Updated Route", desc: "Dynamic recalculation on new events" },
  { step: 8, title: "Waste Collection", desc: "Driver visits ordered collection stops" },
  { step: 9, title: "Status Tracking", desc: "Real-time updates until completion" },
];

export default function WorkflowBanner({ activeStep = 9, compact = false }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
            End-to-End AI Operations Workflow
          </span>
          <h3 className="text-sm font-bold text-slate-800 mt-1">
            9-Stage Intelligent Waste Collection Pipeline
          </h3>
        </div>
        <span className="text-xs text-slate-500">
          Waste Request → AI Assignment → Dynamic Route → Live Tracking
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
        {WORKFLOW_STEPS.map((item, idx) => {
          const done = item.step <= activeStep;
          return (
            <div
              key={item.step}
              className={`relative rounded-xl p-2.5 border transition-all ${
                done
                  ? "bg-emerald-50/70 border-emerald-200 text-green-950"
                  : "bg-slate-50 border-slate-200 text-slate-500"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    done ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-700"
                  }`}
                >
                  {item.step}
                </span>
                {idx < WORKFLOW_STEPS.length - 1 ? (
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-500 hidden lg:block" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                )}
              </div>
              <div className="text-xs font-bold leading-snug">{item.title}</div>
              {!compact && <div className="text-[10px] text-slate-600 mt-0.5 leading-tight">{item.desc}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

import React from "react";
import { Check } from "lucide-react";

const STAGES = ["Pending", "Assigned", "En Route", "Collected", "Completed"];

export default function StatusTimeline({ status }) {
  const currentIndex = Math.max(0, STAGES.indexOf(status));

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between">
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < currentIndex || (idx === currentIndex && status === "Completed");
          const isCurrent = idx === currentIndex && status !== "Completed";
          return (
            <React.Fragment key={stage}>
              <div className="flex flex-col items-center text-center min-w-[56px]">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                    isCompleted
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isCurrent
                      ? "bg-amber-50 border-emerald-600 text-emerald-700 ring-4 ring-emerald-100"
                      : "bg-slate-100 border-slate-300 text-slate-400"
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </div>
                <span
                  className={`mt-1 text-[11px] font-semibold ${
                    idx <= currentIndex ? "text-green-950" : "text-slate-400"
                  }`}
                >
                  {stage}
                </span>
              </div>
              {idx < STAGES.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-1 rounded-full ${
                    idx < currentIndex ? "bg-emerald-500" : "bg-slate-200"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

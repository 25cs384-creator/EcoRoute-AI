import React from "react";
import {
  Leaf,
  TrendingDown,
  Users,
  Network,
  ShieldCheck,
  Building2,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Cpu,
} from "lucide-react";

export const FEASIBILITY_POINTS = [
  "Can be developed using existing GPS, mapping, and route-optimization technologies.",
  "Can initially be tested using simulated vehicles and waste requests.",
  "Can be integrated with municipal vehicles and smart-bin systems in future.",
  "Can scale from a small locality to multiple areas and cities.",
  "Uses software-based optimization, reducing the need for major physical infrastructure changes.",
];

export const CHALLENGES_LIST = [
  "Real-time GPS and traffic data availability.",
  "Accurate vehicle capacity and waste-quantity information.",
  "Network connectivity in certain areas.",
  "Large numbers of simultaneous requests.",
  "Coordination with municipal waste-collection teams.",
  "Data privacy and secure location sharing.",
];

export const SOLUTIONS_LIST = [
  "Use GPS simulation during the prototype stage.",
  "Integrate reliable mapping and traffic APIs.",
  "Use real-time database synchronization.",
  "Apply capacity and priority constraints during optimization.",
  "Start with a small pilot area before city-wide deployment.",
  "Use secure authentication and data management.",
];

export const IMPACT_CATEGORIES = [
  {
    title: "1. Environmental",
    icon: Leaf,
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    desc: "Reduced unnecessary travel, fuel consumption, and CO2 emissions.",
  },
  {
    title: "2. Economic",
    icon: TrendingDown,
    color: "bg-green-50 text-green-800 border-green-200",
    desc: "Lower fuel and vehicle operating costs through optimized routes and better fleet utilization.",
  },
  {
    title: "3. Social",
    icon: Users,
    color: "bg-teal-50 text-teal-700 border-teal-200",
    desc: "Faster and more reliable waste collection with fewer missed or delayed requests.",
  },
  {
    title: "4. Logistics",
    icon: Network,
    color: "bg-sky-50 text-sky-700 border-sky-200",
    desc: "Better coordination of multiple vehicles, collection points, and real-time requests.",
  },
  {
    title: "5. Operational",
    icon: ShieldCheck,
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    desc: "Helps municipal authorities monitor vehicles, requests, capacity, and collection status from a centralized system.",
  },
  {
    title: "6. Smart City",
    icon: Building2,
    color: "bg-amber-50 text-amber-800 border-amber-200",
    desc: "Supports data-driven and intelligent waste-management operations.",
  },
  {
    title: "7. Scalable",
    icon: Maximize2,
    color: "bg-lime-50 text-lime-800 border-lime-200",
    desc: "Can expand from a small locality to multiple municipalities and cities.",
  },
];

export const RESEARCH_FINDINGS = [
  {
    title: "Dynamic Vehicle Routing Problems (DVRP)",
    desc: "Dynamic Vehicle Routing Problems are used to optimize routes when new information arrives in real time.",
  },
  {
    title: "Capacitated Vehicle Routing Problems (CVRP)",
    desc: "Capacitated Vehicle Routing Problems consider vehicle capacity while assigning collection points.",
  },
  {
    title: "IoT and GPS Technologies",
    desc: "IoT and GPS technologies enable real-time monitoring of waste levels and collection vehicles.",
  },
  {
    title: "Traffic-Aware Route Optimization",
    desc: "Traffic-aware route optimization can reduce travel time and improve fleet efficiency.",
  },
  {
    title: "Demand-Responsive Waste Collection",
    desc: "Demand-responsive waste collection allows routes to adapt according to changing collection requirements.",
  },
  {
    title: "Real-Time Routing",
    desc: "Real-time routing can improve vehicle utilization and reduce operational and environmental costs.",
  },
];

export const KEY_REFERENCES = [
  "Research on Dynamic Vehicle Routing Problems.",
  "Research on Capacitated Vehicle Routing Problems.",
  "Research on IoT-Based Smart Waste Management.",
  "Research on Real-Time Waste Collection and Traffic-Aware Route Optimization.",
  "Research on Sustainable Urban Waste Management.",
];

export function FeasibilitySection() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="bg-white rounded-2xl border border-emerald-200 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-green-950">Feasibility</h3>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {FEASIBILITY_POINTS.map((p, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Challenges</h3>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {CHALLENGES_LIST.map((c, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <Lightbulb className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Solutions</h3>
        </div>
        <ul className="space-y-2.5 text-sm text-slate-700">
          {SOLUTIONS_LIST.map((s, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ImpactSection() {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-950 via-green-900 to-emerald-800 text-white rounded-2xl p-6 text-center shadow-md">
        <div className="text-xs font-semibold uppercase tracking-widest text-emerald-300 mb-1">
          Core Mission Statement
        </div>
        <div className="text-xl sm:text-2xl font-extrabold tracking-tight">
          "Fewer unnecessary trips, lower fuel consumption, smarter waste collection."
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {IMPACT_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <div key={cat.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${cat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-900 mb-1">{cat.title}</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{cat.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ResearchSection() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {RESEARCH_FINDINGS.map((rf) => (
          <div key={rf.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm mb-2">
              <Cpu className="w-4 h-4 shrink-0" />
              <span>{rf.title}</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{rf.desc}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-6">
          <h3 className="text-lg font-bold text-green-950 mb-2">Identified Research Gap & EcoRoute AI Innovation</h3>
          <p className="text-sm text-slate-700 mb-3">
            Existing waste-collection systems often rely on fixed routes or limited real-time information.
            EcoRoute AI bridges this gap by continuously combining:
          </p>
          <div className="grid grid-cols-2 gap-2 text-sm font-medium text-green-950">
            {[
              "Real-time requests",
              "Multiple vehicles",
              "Current vehicle location",
              "Vehicle capacity",
              "Vehicle type",
              "Request priority",
              "Traffic conditions",
              "Continuous route updates",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-green-900" />
            <h3 className="text-lg font-bold text-slate-900">Key Reference Categories</h3>
          </div>
          <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside">
            {KEY_REFERENCES.map((ref, idx) => (
              <li key={idx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                {ref}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

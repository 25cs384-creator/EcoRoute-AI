import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Fuel,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import EcoLogo from "../components/EcoLogo";
import WorkflowBanner from "../components/WorkflowBanner";
import StatusTimeline from "../components/StatusTimeline";
import {
  FeasibilitySection,
  ImpactSection,
  ResearchSection,
} from "../components/StaticContentSections";
import { api } from "../api";

const OPTIMIZATION_FACTORS = [
  "Current vehicle location",
  "Vehicle capacity & current load",
  "Vehicle type & waste compatibility",
  "New & pending requests",
  "Request priority level",
  "Distance & estimated travel time",
  "Traffic & road conditions",
  "Vehicle collection status",
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [trackId, setTrackId] = useState("REQ-2026-0001");
  const [trackedReq, setTrackedReq] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);

  const handleTrack = async (e) => {
    e?.preventDefault();
    if (!trackId.trim()) return;
    setTracking(true);
    setTrackError("");
    try {
      const data = await api.getRequest(trackId.trim().toUpperCase());
      setTrackedReq(data);
    } catch (err) {
      setTrackedReq(null);
      setTrackError(err.message || "Request ID not found");
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <EcoLogo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#solution" className="hover:text-emerald-700">Solution</a>
            <a href="#how-it-works" className="hover:text-emerald-700">How It Works</a>
            <a href="#impact" className="hover:text-emerald-700">Impact</a>
            <a href="#feasibility" className="hover:text-emerald-700">Feasibility</a>
            <a href="#research" className="hover:text-emerald-700">Research</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/auth?mode=login"
              className="px-3.5 py-2 text-sm font-semibold text-green-900 hover:bg-emerald-50 rounded-xl transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/auth?mode=register"
              className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition-colors inline-flex items-center gap-1.5"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 bg-white/10 border border-emerald-400/30 rounded-full px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Smart India Hackathon 2026 · PS ID: SIH26205 · Team Sophrosyne</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              AI-Powered Smart Waste Collection &amp;{" "}
              <span className="text-emerald-400">Dynamic Multi-Vehicle</span> Route Optimization
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed">
              Traditional municipal waste systems rely on static fixed routes, causing unnecessary trips,
              excess fuel burn, and missed requests. EcoRoute AI dynamically matches every waste request
              to the <strong>nearest suitable vehicle</strong> and continuously re-optimizes fleet routes.
            </p>

            <div className="bg-white/10 border-l-4 border-emerald-400 px-4 py-3 rounded-r-xl text-sm sm:text-base font-semibold text-white">
              “Fewer unnecessary trips, lower fuel consumption, smarter waste collection.”
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => navigate("/auth")}
                className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 text-green-950 font-bold rounded-xl shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate("/auth?role=household")}
                className="px-5 py-3 bg-white text-green-950 hover:bg-emerald-50 font-bold rounded-xl shadow transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-emerald-600" /> Submit Waste Request
              </button>
              <a
                href="#track-collection"
                className="px-5 py-3 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold rounded-xl transition-all inline-flex items-center gap-2"
              >
                <Search className="w-4 h-4" /> Track Collection
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs text-emerald-100">
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <div className="text-slate-300">Theme</div>
                <div className="font-bold text-white mt-0.5">Transportation &amp; Logistics</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <div className="text-slate-300">PS Category</div>
                <div className="font-bold text-white mt-0.5">Software (SIH26205)</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <div className="text-slate-300">Core Engine</div>
                <div className="font-bold text-white mt-0.5">AI DVRP + CVRP</div>
              </div>
            </div>
          </div>

          {/* Modern Vector City Map Illustration */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl p-5 shadow-2xl border border-emerald-200/30 text-slate-800">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    AI Multi-Vehicle Distribution Concept
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">
                    Nearest Suitable Vehicle Selection vs. Naive Nearest
                  </h3>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">Live Simulation</span>
              </div>

              <svg viewBox="0 0 540 330" className="w-full h-auto rounded-2xl bg-slate-50 border border-slate-200">
                {/* City grid */}
                <g stroke="#e2e8f0" strokeWidth="1.5">
                  <line x1="0" y1="70" x2="540" y2="70" />
                  <line x1="0" y1="150" x2="540" y2="150" />
                  <line x1="0" y1="230" x2="540" y2="230" />
                  <line x1="110" y1="0" x2="110" y2="330" />
                  <line x1="250" y1="0" x2="250" y2="330" />
                  <line x1="400" y1="0" x2="400" y2="330" />
                </g>

                {/* Zone patches */}
                <rect x="25" y="25" width="140" height="80" rx="14" fill="#ecfdf5" stroke="#a7f3d0" />
                <text x="38" y="45" fontSize="11" fontWeight="700" fill="#065f46">Zone A · Commercial</text>
                <rect x="330" y="175" width="180" height="110" rx="14" fill="#eff6ff" stroke="#bfdbfe" />
                <text x="345" y="196" fontSize="11" fontWeight="700" fill="#1e40af">Zone B · Residential</text>

                {/* Rejected Naive Route (dashed red) */}
                <path
                  d="M 190 95 L 130 140"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  strokeDasharray="5,5"
                  fill="none"
                />
                <text x="122" y="114" fontSize="10" fontWeight="700" fill="#dc2626">
                  Skipped: Incompatible / Full
                </text>

                {/* Optimized Route 1 (Emerald) */}
                <path
                  d="M 80 265 L 110 230 L 130 150 L 250 150 L 250 70 L 455 70"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                {/* Optimized Route 2 (Blue) */}
                <path
                  d="M 435 270 L 400 230 L 340 230 L 340 150 L 455 70"
                  stroke="#2563eb"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                {/* Traffic warning */}
                <circle cx="295" cy="150" r="14" fill="#fef2f2" stroke="#ef4444" strokeWidth="2" />
                <text x="295" y="154" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626">!</text>
                <text x="295" y="177" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">Traffic Detour</text>

                {/* Recovery Facility */}
                <rect x="415" y="38" width="102" height="38" rx="10" fill="#14532d" />
                <text x="466" y="61" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">♻ Recovery Hub</text>

                {/* Collection Points */}
                <circle cx="130" cy="150" r="11" fill="#f59e0b" stroke="#fff" strokeWidth="2.5" />
                <text x="130" y="154" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">1</text>
                <text x="75" y="172" fontSize="10" fontWeight="700" fill="#334155">Organic 420kg</text>

                <circle cx="250" cy="70" r="11" fill="#10b981" stroke="#fff" strokeWidth="2.5" />
                <text x="250" y="74" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">2</text>
                <text x="215" y="52" fontSize="10" fontWeight="700" fill="#334155">Smart Bin 88%</text>

                <circle cx="340" cy="230" r="11" fill="#2563eb" stroke="#fff" strokeWidth="2.5" />
                <text x="340" y="234" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">1</text>
                <text x="345" y="253" fontSize="10" fontWeight="700" fill="#1e3a8a">E-Waste 140kg</text>

                {/* Vehicles */}
                <rect x="165" y="78" width="95" height="26" rx="8" fill="#ef4444" />
                <text x="212" y="95" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">VEH-105 (Full)</text>

                <rect x="30" y="252" width="110" height="28" rx="8" fill="#10b981" />
                <text x="85" y="270" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">🚛 VEH-102 Organic</text>

                <rect x="380" y="260" width="115" height="28" rx="8" fill="#2563eb" />
                <text x="437" y="278" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">⚡ VEH-103 EV E-Waste</text>
              </svg>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-100">
                  <div className="font-bold text-emerald-800">23–32%</div>
                  <div className="text-slate-600">Less Travel Distance</div>
                </div>
                <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-100">
                  <div className="font-bold text-emerald-800">100%</div>
                  <div className="text-slate-600">Capacity-Safe Match</div>
                </div>
                <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-100">
                  <div className="font-bold text-emerald-800">Real-Time</div>
                  <div className="text-slate-600">Dynamic Rerouting</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Track Collection Bar */}
      <section id="track-collection" className="max-w-5xl mx-auto px-4 sm:px-6 -mt-7 relative z-20">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-5 sm:p-6">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
                Instant Collection Tracker (Try: REQ-2026-0001, REQ-2026-0003, REQ-2026-0005)
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                  placeholder="Enter unique Request ID (e.g., REQ-2026-0001)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={tracking}
              className="sm:mt-5 px-6 py-2.5 bg-green-950 hover:bg-green-900 text-white font-semibold rounded-xl transition-colors cursor-pointer"
            >
              {tracking ? "Tracking..." : "Track Collection"}
            </button>
          </form>

          {trackError && (
            <div className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
              {trackError}
            </div>
          )}

          {trackedReq && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-bold text-green-950">{trackedReq.id}</span> ·{" "}
                  <span className="text-slate-600">{trackedReq.waste_type} ({trackedReq.quantity_kg} kg)</span> ·{" "}
                  <span className="text-slate-600">{trackedReq.area_zone}</span>
                </div>
                <div className="text-xs font-semibold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
                  Vehicle: {trackedReq.assigned_vehicle_id || "Awaiting AI Dispatch"} · Driver: {trackedReq.assigned_driver_name || "Pending"}
                </div>
              </div>
              <StatusTimeline status={trackedReq.status} />
            </div>
          )}
        </div>
      </section>

      {/* About the Solution + AI Assignment + Dynamic Routing */}
      <section id="solution" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            About The Solution
          </span>
          <h2 className="text-3xl font-extrabold text-green-950">
            Intelligent Waste Logistics Built for Modern Smart Cities
          </h2>
          <p className="text-slate-600">
            EcoRoute AI unifies citizen requests, IoT smart bins, fleet telemetry, and AI/ML route optimization
            into a single real-time command platform.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">AI Vehicle Assignment</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Instead of blindly picking the closest truck, EcoRoute AI checks <strong>vehicle type compatibility</strong>,
              <strong> maximum capacity &amp; current load</strong>, pending stops, priority, and road conditions to select
              the <strong>nearest suitable vehicle</strong> and explains why alternatives were excluded.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Dynamic Route Optimization</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Solves Capacitated &amp; Dynamic Vehicle Routing (CVRP + DVRP) using priority weights, traffic multipliers,
              and 2-Opt local search. Whenever new requests, roadblocks, or breakdowns occur, routes recalculate
              instantly to prevent backtracking.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Fuel className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Fuel &amp; CO2 Impact Analytics</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Compares optimized routes against conventional fixed-route baselines to quantify avoided travel distance,
              liters of fuel saved, operating cost reductions, and CO2 emissions prevented across every vehicle and zone.
            </p>
          </div>
        </div>

        {/* 8 Optimization Factors */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-lg font-bold text-green-950 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-600" />
              8 Optimization Factors Evaluated by EcoRoute AI
            </h3>
            <span className="text-xs text-slate-500">Capacity &amp; vehicle-type constraints are strictly enforced</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {OPTIMIZATION_FACTORS.map((f, i) => (
              <div key={f} className="flex items-center gap-2.5 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200 text-sm font-medium text-slate-700">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works (9-Step Workflow) */}
      <section id="how-it-works" className="bg-emerald-50/50 border-y border-emerald-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-white px-3 py-1 rounded-full border border-emerald-200">
              How It Works
            </span>
            <h2 className="text-3xl font-extrabold text-green-950 mt-2">
              Complete 9-Step Collection Workflow
            </h2>
          </div>
          <WorkflowBanner activeStep={9} />
        </div>
      </section>

      {/* Environmental Impact & Benefits */}
      <section id="impact" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Environmental &amp; Municipal Impact
          </span>
          <h2 className="text-3xl font-extrabold text-green-950 mt-2">
            7 Pillars of Impact &amp; System Benefits
          </h2>
        </div>
        <ImpactSection />
      </section>

      {/* Feasibility, Challenges & Solutions */}
      <section id="feasibility" className="bg-slate-100/80 border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-white px-3 py-1 rounded-full border border-emerald-200">
              Feasibility &amp; Viability
            </span>
            <h2 className="text-3xl font-extrabold text-green-950 mt-2">
              Practical Deployment, Challenges &amp; Mitigation Solutions
            </h2>
          </div>
          <FeasibilitySection />
        </div>
      </section>

      {/* Research Findings & References */}
      <section id="research" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Research Foundation
          </span>
          <h2 className="text-3xl font-extrabold text-green-950 mt-2">
            Research Findings, Gap Analysis &amp; References
          </h2>
        </div>
        <ResearchSection />
      </section>

      {/* Footer */}
      <footer className="bg-green-950 text-emerald-100 py-10 border-t border-green-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <EcoLogo dark />
          <div className="text-xs text-center sm:text-right text-emerald-200/80 space-y-1">
            <div>Smart India Hackathon 2026 · Problem Statement ID: SIH26205 · Software Category</div>
            <div>Prototype uses simulated GPS, traffic, and IoT smart-bin telemetry for demonstration.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

import React from "react";
import {
  FeasibilitySection,
  ImpactSection,
  ResearchSection,
} from "../components/StaticContentSections";
import WorkflowBanner from "../components/WorkflowBanner";

export default function ResearchAboutView() {
  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
          Smart India Hackathon 2026 · SIH26205 · Team Sophrosyne
        </span>
        <h2 className="text-2xl font-extrabold text-green-950">
          EcoRoute AI — Project Concept, Feasibility, Impact &amp; Research
        </h2>
        <p className="text-sm text-slate-600 max-w-4xl">
          Problem Statement: <em>Student Innovation – Submit your ideas to address the growing pressures on the
          city's resources, transport networks, and logistic infrastructure</em> (Theme: Transportation and Logistics ·
          Category: Software).
        </p>
      </div>

      <WorkflowBanner activeStep={9} />

      <div className="space-y-3">
        <h3 className="text-xl font-extrabold text-green-950">Impact &amp; Benefits (7 Categories)</h3>
        <ImpactSection />
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-extrabold text-green-950">Feasibility, Challenges &amp; Solutions</h3>
        <FeasibilitySection />
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-extrabold text-green-950">Research Findings, Research Gap &amp; References</h3>
        <ResearchSection />
      </div>
    </div>
  );
}

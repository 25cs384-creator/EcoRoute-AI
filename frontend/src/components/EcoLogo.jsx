import React from "react";

export default function EcoLogo({ dark = false, size = "md" }) {
  const iconSize = size === "lg" ? 42 : size === "sm" ? 28 : 34;
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="11" fill="#14532d" />
        <path
          d="M11 26C11 19 16.5 13 24.5 12.5C27.5 12.3 29.5 13 29.5 13C29.5 13 29 21 23 25.5C19 28.5 14 27.5 11 26Z"
          fill="#10b981"
          fillOpacity="0.25"
          stroke="#34d399"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M11 28L17.5 21.5L21.5 24L28.5 15.5"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="28" r="2.2" fill="#a7f3d0" />
        <circle cx="28.5" cy="15.5" r="2.4" fill="#34d399" />
      </svg>
      <div className="leading-tight">
        <div className={`font-bold tracking-tight ${size === "lg" ? "text-xl" : "text-base"} ${dark ? "text-white" : "text-green-950"}`}>
          EcoRoute <span className="text-emerald-500">AI</span>
        </div>
        <div className={`text-[10px] font-medium tracking-wide uppercase ${dark ? "text-emerald-200/80" : "text-slate-500"}`}>
          Team Sophrosyne · SIH 2026
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef } from "react";
import L from "leaflet";

const ROUTE_COLORS = ["#10b981", "#2563eb", "#7c3aed", "#0d9488", "#db2777"];

const STATUS_BADGE_COLOR = {
  Pending: "#f59e0b",
  Assigned: "#3b82f6",
  "En Route": "#8b5cf6",
  Collected: "#14b8a6",
  Completed: "#10b981",
};

const VEHICLE_COLOR = {
  Available: "#10b981",
  Assigned: "#3b82f6",
  "En Route": "#6366f1",
  Collecting: "#0d9488",
  "Capacity Full": "#f97316",
  "Under Maintenance": "#ef4444",
  Offline: "#64748b",
};

export default function EcoMap({
  vehicles = [],
  requests = [],
  routes = [],
  smartBins = [],
  incidents = [],
  unloadingFacility = null,
  selectedVehicleId = null,
  showPreviousRoutes = true,
  height = "440px",
  pickLocationMode = false,
  pickedLocation = null,
  onPickLocation = null,
  onSelectVehicle = null,
  onSelectRequest = null,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.962, 77.618],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19,
    }).addTo(map);

    const layers = L.layerGroup().addTo(map);
    mapRef.current = map;
    layersRef.current = layers;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleClick = (e) => {
      if (pickLocationMode && onPickLocation) {
        onPickLocation({
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5)),
        });
      }
    };
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [pickLocationMode, onPickLocation]);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;
    layers.clearLayers();

    // 1. Unloading Facility
    if (unloadingFacility) {
      const hubIcon = L.divIcon({
        className: "",
        html: `<div style="background:#14532d;color:#fff;border:2px solid #fff;border-radius:10px;padding:3px 7px;font-size:11px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.3);white-space:nowrap;">♻ Recovery Hub</div>`,
        iconSize: [110, 26],
        iconAnchor: [55, 13],
      });
      L.marker([unloadingFacility.lat, unloadingFacility.lng], { icon: hubIcon })
        .bindPopup(`<b>${unloadingFacility.name}</b><br/>Designated Unloading & Material Recovery Facility`)
        .addTo(layers);
    }

    // 2. Incidents (Traffic / Roadblocks)
    incidents
      .filter((i) => !i.is_resolved)
      .forEach((inc) => {
        L.circle([inc.lat, inc.lng], {
          radius: 900,
          color: "#ef4444",
          fillColor: "#ef4444",
          fillOpacity: 0.12,
          weight: 1.5,
          dashArray: "4,4",
        }).addTo(layers);

        const incIcon = L.divIcon({
          className: "",
          html: `<div style="background:#fef2f2;color:#b91c1c;border:2px solid #ef4444;border-radius:999px;padding:2px 7px;font-size:11px;font-weight:700;box-shadow:0 2px 4px rgba(0,0,0,0.2);white-space:nowrap;">⚠ ${inc.issue_type}</div>`,
          iconSize: [110, 24],
          iconAnchor: [55, 12],
        });
        L.marker([inc.lat, inc.lng], { icon: incIcon })
          .bindPopup(
            `<b>${inc.issue_type} (${inc.severity})</b><br/>Zone: ${inc.area_zone}<br/>${inc.description}<br/>Traffic Multiplier: ${inc.traffic_multiplier}x`
          )
          .addTo(layers);
      });

    // 3. Routes (Previous dashed vs Active solid)
    routes.forEach((r, idx) => {
      if (selectedVehicleId && r.vehicle_id !== selectedVehicleId) return;
      const color = ROUTE_COLORS[idx % ROUTE_COLORS.length];

      if (showPreviousRoutes && r.previous_polyline_coords && r.previous_polyline_coords.length > 1) {
        L.polyline(r.previous_polyline_coords, {
          color: "#f59e0b",
          weight: 3.5,
          opacity: 0.75,
          dashArray: "7, 7",
        })
          .bindPopup(
            `<b>Previous Route (${r.vehicle_id} v${Math.max(1, r.version - 1)})</b><br/>Distance: ${r.previous_distance_km ?? "N/A"} km`
          )
          .addTo(layers);
      }

      if (r.polyline_coords && r.polyline_coords.length > 1) {
        L.polyline(r.polyline_coords, {
          color,
          weight: 4.5,
          opacity: 0.92,
        })
          .bindPopup(
            `<b>Optimized Route: ${r.vehicle_id} (v${r.version})</b><br/>Distance: ${r.total_distance_km} km (vs ${r.conventional_distance_km} km conventional)<br/>ETA: ${r.estimated_duration_min} min · Traffic: ${r.traffic_level}<br/><i>${r.recalculation_reason}</i>`
          )
          .addTo(layers);
      }

      // Sequence badges along waypoints
      (r.waypoints || []).forEach((wp) => {
        const seqIcon = L.divIcon({
          className: "",
          html: `<div style="background:${color};color:#fff;width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,0.3);">${wp.sequence}</div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        L.marker([wp.lat, wp.lng], { icon: seqIcon })
          .bindPopup(
            `<b>Stop #${wp.sequence} · ${wp.request_id}</b><br/>${wp.waste_type} (${wp.quantity_kg} kg) · Priority: ${wp.priority}<br/>ETA: ${wp.eta_min} min · Free Cap After: ${wp.remaining_capacity_after_kg} kg`
          )
          .addTo(layers);
      });
    });

    // 4. Smart Bins
    smartBins.forEach((b) => {
      const fillColor = b.fill_level_pct >= 80 ? "#dc2626" : b.fill_level_pct >= 65 ? "#f59e0b" : "#10b981";
      const binIcon = L.divIcon({
        className: "",
        html: `<div style="background:#fff;border:2px solid ${fillColor};color:${fillColor};border-radius:8px;padding:1px 5px;font-size:10px;font-weight:700;box-shadow:0 1px 4px rgba(0,0,0,0.2);">🗑 ${Math.round(b.fill_level_pct)}%</div>`,
        iconSize: [48, 20],
        iconAnchor: [24, 10],
      });
      L.marker([b.lat, b.lng], { icon: binIcon })
        .bindPopup(
          `<b>${b.name} (Simulated IoT)</b><br/>Type: ${b.waste_type}<br/>Fill Level: <b>${b.fill_level_pct}%</b><br/>${b.address}`
        )
        .addTo(layers);
    });

    // 5. Waste Requests
    requests.forEach((req) => {
      if (req.status === "Completed") return;
      const color = STATUS_BADGE_COLOR[req.status] || "#64748b";
      const isUrgent = req.priority === "Critical" || req.priority === "High";
      const reqIcon = L.divIcon({
        className: "",
        html: `<div style="background:${color};color:#fff;border:2px solid #fff;border-radius:999px;padding:2px 7px;font-size:10px;font-weight:700;box-shadow:0 2px 5px rgba(0,0,0,0.25);white-space:nowrap;">${isUrgent ? "!" : "•"} ${req.waste_type} ${req.quantity_kg}kg</div>`,
        iconSize: [90, 22],
        iconAnchor: [45, 11],
      });
      const marker = L.marker([req.lat, req.lng], { icon: reqIcon }).bindPopup(
        `<b>${req.id} (${req.status})</b><br/>${req.requester_name}<br/>Waste: ${req.waste_type} · ${req.quantity_kg} kg · Priority: <b>${req.priority}</b><br/>Vehicle: ${req.assigned_vehicle_id || "Unassigned"}<br/>${req.address}`
      );
      if (onSelectRequest) {
        marker.on("click", () => onSelectRequest(req));
      }
      marker.addTo(layers);
    });

    // 6. Collection Vehicles
    vehicles.forEach((v) => {
      const color = VEHICLE_COLOR[v.status] || "#334155";
      const isSelected = selectedVehicleId === v.id;
      const vehIcon = L.divIcon({
        className: "",
        html: `<div style="background:${color};color:#fff;border:${isSelected ? "3px solid #14532d" : "2px solid #fff"};border-radius:10px;padding:3px 8px;font-size:11px;font-weight:700;box-shadow:0 3px 8px rgba(0,0,0,0.35);white-space:nowrap;">🚛 ${v.id} (${v.utilization_pct}%)</div>`,
        iconSize: [110, 26],
        iconAnchor: [55, 13],
      });
      const marker = L.marker([v.current_lat, v.current_lng], { icon: vehIcon, zIndexOffset: 500 }).bindPopup(
        `<b>${v.id} — ${v.name}</b><br/>Type: ${v.vehicle_type} (${v.fuel_type})<br/>Status: <b>${v.status}</b><br/>Load: ${v.current_load_kg} / ${v.max_capacity_kg} kg (${v.available_capacity_kg} kg free)<br/>Driver: ${v.driver_name}`
      );
      if (onSelectVehicle) {
        marker.on("click", () => onSelectVehicle(v));
      }
      marker.addTo(layers);
    });

    // 7. Picked location marker (in Request Form)
    if (pickedLocation) {
      const pinIcon = L.divIcon({
        className: "",
        html: `<div style="background:#14532d;color:#fff;border:2px solid #34d399;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;box-shadow:0 3px 8px rgba(0,0,0,0.35);">📍 Selected Pickup</div>`,
        iconSize: [120, 26],
        iconAnchor: [60, 13],
      });
      L.marker([pickedLocation.lat, pickedLocation.lng], { icon: pinIcon, zIndexOffset: 700 }).addTo(layers);
    }
  }, [
    vehicles,
    requests,
    routes,
    smartBins,
    incidents,
    unloadingFacility,
    selectedVehicleId,
    showPreviousRoutes,
    pickedLocation,
    onSelectVehicle,
    onSelectRequest,
  ]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <div
        ref={containerRef}
        style={{ height, width: "100%", cursor: pickLocationMode ? "crosshair" : "grab" }}
      />
      <div className="absolute bottom-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 text-[11px] text-slate-700">
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Optimized Route</span>
        {showPreviousRoutes && (
          <span className="inline-flex items-center gap-1"><span className="w-3 border-t-2 border-dashed border-amber-500 inline-block" /> Previous Route</span>
        )}
        <span className="inline-flex items-center gap-1">🚛 Vehicle</span>
        <span className="inline-flex items-center gap-1">⚠ Traffic/Roadblock</span>
        <span className="inline-flex items-center gap-1">♻ Recovery Hub</span>
        <span className="text-slate-400">| Simulated City Telemetry</span>
      </div>
    </div>
  );
}

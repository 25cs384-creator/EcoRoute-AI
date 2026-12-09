import json
import math
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .ai_optimizer import (
    UNLOADING_FACILITY,
    assign_request_smartly,
    compute_fuel_and_emissions,
    evaluate_vehicle_candidates,
    optimize_vehicle_route,
    recalculate_for_incident_or_breakdown,
)
from .auth import (
    create_access_token,
    get_current_user,
    get_optional_user,
    hash_password,
    verify_password,
)
from .database import Base, SessionLocal, engine, get_db
from .models import (
    Notification,
    OperationalIssue,
    RoutePlan,
    SmartBin,
    StatusHistory,
    User,
    Vehicle,
    WasteRequest,
)
from .schemas import (
    ForgotPasswordRequest,
    IncidentCreate,
    LoginRequest,
    ManualAssignPayload,
    RegisterRequest,
    SmartBinPing,
    StatusUpdatePayload,
    VehicleCreate,
    VehicleUpdate,
    WasteRequestCreate,
    WasteRequestUpdate,
)
from .seed import seed_database


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, event: str, payload: Dict[str, Any]):
        dead = []
        message = json.dumps({"event": event, "payload": payload, "ts": datetime.now(timezone.utc).isoformat()})
        for conn in self.active_connections:
            try:
                await conn.send_text(message)
            except Exception:
                dead.append(conn)
        for d in dead:
            self.disconnect(d)


ws_manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="EcoRoute AI API",
    description="AI-Powered Smart Waste Collection & Dynamic Multi-Vehicle Route Optimization (SIH 2026 - Team Sophrosyne)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------- SERIALIZERS --------------------
def serialize_user(u: User) -> Dict[str, Any]:
    return {
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "full_name": u.full_name,
        "role": u.role,
        "phone": u.phone,
        "organization": u.organization,
    }


def serialize_vehicle(v: Vehicle, db: Session) -> Dict[str, Any]:
    compat = json.loads(v.compatible_waste_types or "[]")
    active_reqs = (
        db.query(WasteRequest)
        .filter(WasteRequest.assigned_vehicle_id == v.id, WasteRequest.status.in_(["Assigned", "En Route", "Collecting"]))
        .all()
    )
    committed_kg = sum(r.quantity_kg for r in active_reqs)
    available_cap = max(0.0, v.max_capacity_kg - v.current_load_kg - committed_kg)
    active_plan = (
        db.query(RoutePlan)
        .filter(RoutePlan.vehicle_id == v.id, RoutePlan.is_active == True)
        .order_by(RoutePlan.version.desc())
        .first()
    )
    return {
        "id": v.id,
        "registration_number": v.registration_number,
        "name": v.name,
        "vehicle_type": v.vehicle_type,
        "compatible_waste_types": compat,
        "max_capacity_kg": v.max_capacity_kg,
        "current_load_kg": round(v.current_load_kg, 1),
        "committed_pending_kg": round(committed_kg, 1),
        "available_capacity_kg": round(available_cap, 1),
        "utilization_pct": round(((v.current_load_kg + committed_kg) / max(1.0, v.max_capacity_kg)) * 100, 1),
        "current_lat": v.current_lat,
        "current_lng": v.current_lng,
        "home_depot_lat": v.home_depot_lat,
        "home_depot_lng": v.home_depot_lng,
        "status": v.status,
        "driver_id": v.driver_id,
        "driver_name": v.driver_name,
        "fuel_type": v.fuel_type,
        "fuel_efficiency_km_per_l": v.fuel_efficiency_km_per_l,
        "total_distance_km": round(v.total_distance_km, 2),
        "total_collections": v.total_collections,
        "assigned_request_ids": [r.id for r in active_reqs],
        "active_route": serialize_route(active_plan) if active_plan else None,
        "last_updated": v.last_updated.isoformat() if v.last_updated else None,
    }


def serialize_route(p: RoutePlan) -> Dict[str, Any]:
    return {
        "id": p.id,
        "vehicle_id": p.vehicle_id,
        "version": p.version,
        "is_active": p.is_active,
        "waypoints": json.loads(p.waypoint_order or "[]"),
        "polyline_coords": json.loads(p.polyline_coords or "[]"),
        "previous_polyline_coords": json.loads(p.previous_polyline_coords) if p.previous_polyline_coords else None,
        "previous_distance_km": p.previous_distance_km,
        "total_distance_km": p.total_distance_km,
        "conventional_distance_km": p.conventional_distance_km,
        "distance_saved_km": round(max(0.0, p.conventional_distance_km - p.total_distance_km), 2),
        "estimated_duration_min": p.estimated_duration_min,
        "traffic_level": p.traffic_level,
        "road_condition": p.road_condition,
        "recalculation_reason": p.recalculation_reason,
        "unloading_point_name": p.unloading_point_name,
        "unloading_lat": p.unloading_lat,
        "unloading_lng": p.unloading_lng,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }


def serialize_request(r: WasteRequest) -> Dict[str, Any]:
    reason_obj = None
    if r.assignment_reason:
        try:
            reason_obj = json.loads(r.assignment_reason)
        except Exception:
            reason_obj = {"summary": r.assignment_reason}
    return {
        "id": r.id,
        "requester_id": r.requester_id,
        "requester_name": r.requester_name,
        "source_type": r.source_type,
        "area_zone": r.area_zone,
        "address": r.address,
        "lat": r.lat,
        "lng": r.lng,
        "waste_type": r.waste_type,
        "quantity_kg": r.quantity_kg,
        "priority": r.priority,
        "status": r.status,
        "notes": r.notes,
        "assigned_vehicle_id": r.assigned_vehicle_id,
        "assigned_driver_name": r.assigned_driver_name,
        "assignment_reason": reason_obj,
        "collected_quantity_kg": r.collected_quantity_kg,
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "updated_at": r.updated_at.isoformat() if r.updated_at else None,
        "history": [
            {
                "status": h.status,
                "updated_by": h.updated_by,
                "notes": h.notes,
                "timestamp": h.timestamp.isoformat() if h.timestamp else None,
            }
            for h in r.history
        ],
    }


def next_request_id(db: Session) -> str:
    existing = db.query(WasteRequest.id).all()
    max_num = 10
    for (rid,) in existing:
        try:
            num = int(rid.split("-")[-1])
            if num > max_num:
                max_num = num
        except Exception:
            pass
    return f"REQ-2026-{max_num + 1:04d}"


# -------------------- HEALTH & WEBSOCKET --------------------
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "EcoRoute AI Backend",
        "team": "Sophrosyne",
        "hackathon": "Smart India Hackathon 2026",
        "ps_id": "SIH26205",
        "simulation_notice": "Prototype uses simulated GPS, traffic, and smart-bin telemetry when live municipal feeds are unavailable.",
    }


@app.websocket("/ws/realtime")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


# -------------------- AUTHENTICATION --------------------
@app.post("/api/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter((User.email == payload.identifier) | (User.username == payload.identifier))
        .first()
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email/username or password")
    if payload.role and user.role != payload.role:
        raise HTTPException(
            status_code=403,
            detail=f"Account '{user.username}' belongs to role '{user.role}', not '{payload.role}'.",
        )
    token = create_access_token(user)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@app.post("/api/auth/register")
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    if payload.role not in {"admin", "household", "driver", "team"}:
        raise HTTPException(status_code=400, detail="Invalid role selected")
    if db.query(User).filter((User.email == payload.email) | (User.username == payload.username)).first():
        raise HTTPException(status_code=409, detail="Username or email already registered")

    user = User(
        username=payload.username,
        email=payload.email,
        full_name=payload.full_name,
        password_hash=hash_password(payload.password),
        role=payload.role,
        phone=payload.phone,
        organization=payload.organization,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token(user)
    return {"access_token": token, "token_type": "bearer", "user": serialize_user(user)}


@app.post("/api/auth/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with that email")
    if payload.new_password:
        user.password_hash = hash_password(payload.new_password)
        db.commit()
        return {"message": f"Password updated for {user.email}. You may now log in."}
    return {"message": f"Password reset verified for {user.email} (Prototype demo mode: submit new_password to reset immediately)."}


@app.get("/api/auth/me")
def me(current_user: User = Depends(get_current_user)):
    return serialize_user(current_user)


@app.get("/api/users/drivers")
def list_drivers(db: Session = Depends(get_db)):
    drivers = db.query(User).filter(User.role == "driver").all()
    return [serialize_user(d) for d in drivers]


# -------------------- WASTE REQUESTS --------------------
@app.get("/api/requests")
def list_requests(
    status: Optional[str] = None,
    waste_type: Optional[str] = None,
    priority: Optional[str] = None,
    area_zone: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    q = db.query(WasteRequest)
    if status and status != "All":
        q = q.filter(WasteRequest.status == status)
    if waste_type and waste_type != "All":
        q = q.filter(WasteRequest.waste_type == waste_type)
    if priority and priority != "All":
        q = q.filter(WasteRequest.priority == priority)
    if area_zone and area_zone != "All":
        q = q.filter(WasteRequest.area_zone == area_zone)
    items = q.order_by(WasteRequest.created_at.desc()).all()
    if search:
        s = search.lower()
        items = [
            r
            for r in items
            if s in r.id.lower()
            or s in r.address.lower()
            or s in r.area_zone.lower()
            or s in r.requester_name.lower()
            or s in (r.assigned_vehicle_id or "").lower()
            or s in (r.assigned_driver_name or "").lower()
        ]
    return [serialize_request(r) for r in items]


@app.get("/api/requests/{request_id}")
def get_request(request_id: str, db: Session = Depends(get_db)):
    r = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Waste request not found")
    return serialize_request(r)


@app.post("/api/requests")
async def create_request(
    payload: WasteRequestCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    rid = next_request_id(db)
    req_name = payload.requester_name or (current_user.full_name if current_user else "Citizen / Guest")
    req = WasteRequest(
        id=rid,
        requester_id=current_user.id if current_user else None,
        requester_name=req_name,
        source_type=payload.source_type,
        area_zone=payload.area_zone,
        address=payload.address,
        lat=payload.lat,
        lng=payload.lng,
        waste_type=payload.waste_type,
        quantity_kg=payload.quantity_kg,
        priority=payload.priority,
        status="Pending",
        notes=payload.notes,
    )
    db.add(req)
    db.add(
        StatusHistory(
            request_id=rid,
            status="Pending",
            updated_by=req_name,
            notes=f"{payload.source_type} request created ({payload.waste_type}, {payload.quantity_kg} kg)",
        )
    )
    db.add(
        Notification(
            target_role="admin",
            category="new_request",
            title=f"New Waste Request {rid}",
            message=f"{payload.priority} priority {payload.waste_type} ({payload.quantity_kg} kg) at {payload.area_zone}.",
            related_id=rid,
        )
    )
    db.commit()
    db.refresh(req)

    ai_result = None
    if payload.auto_assign:
        ai_result = assign_request_smartly(db, req, actor_name="EcoRoute AI Auto-Dispatch")
        db.refresh(req)

    serialized = serialize_request(req)
    await ws_manager.broadcast("request_created", {"request": serialized, "ai_assignment": ai_result})
    return {"request": serialized, "ai_assignment": ai_result}


@app.put("/api/requests/{request_id}")
async def update_request(request_id: str, payload: WasteRequestUpdate, db: Session = Depends(get_db)):
    req = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    for field in ["priority", "waste_type", "quantity_kg", "address", "notes", "collected_quantity_kg"]:
        val = getattr(payload, field)
        if val is not None:
            setattr(req, field, val)
    if payload.status:
        req.status = payload.status
        db.add(StatusHistory(request_id=req.id, status=payload.status, updated_by="Municipal Team", notes="Request details updated"))
    db.commit()
    db.refresh(req)
    if req.assigned_vehicle_id:
        veh = db.query(Vehicle).filter(Vehicle.id == req.assigned_vehicle_id).first()
        if veh:
            optimize_vehicle_route(db, veh, recalculation_reason=f"Request {req.id} updated")
    await ws_manager.broadcast("request_updated", serialize_request(req))
    return serialize_request(req)


@app.get("/api/requests/{request_id}/evaluate-ai")
def preview_ai_assignment(request_id: str, db: Session = Depends(get_db)):
    req = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    ev = evaluate_vehicle_candidates(db, req)
    if ev["selected"]:
        ev["selected"] = {k: v for k, v in ev["selected"].items() if k != "vehicle"}
    ev["candidates"] = [{k: v for k, v in c.items() if k != "vehicle"} for c in ev["candidates"]]
    return ev


@app.post("/api/requests/{request_id}/assign-ai")
async def trigger_ai_assignment(request_id: str, db: Session = Depends(get_db)):
    req = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    result = assign_request_smartly(db, req, actor_name="EcoRoute AI Engine")
    db.refresh(req)
    await ws_manager.broadcast("vehicle_assigned", {"request": serialize_request(req), "result": result})
    return {"request": serialize_request(req), "ai_assignment": result}


@app.post("/api/requests/{request_id}/assign-manual")
async def manual_override_assignment(request_id: str, payload: ManualAssignPayload, db: Session = Depends(get_db)):
    req = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    veh = db.query(Vehicle).filter(Vehicle.id == payload.vehicle_id).first()
    if not veh:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    compat = json.loads(veh.compatible_waste_types or "[]")
    if req.waste_type not in compat:
        raise HTTPException(
            status_code=400,
            detail=f"Constraint Blocked: {veh.id} ({veh.vehicle_type}) is incompatible with '{req.waste_type}' waste.",
        )

    active_committed = sum(
        r.quantity_kg
        for r in db.query(WasteRequest)
        .filter(
            WasteRequest.assigned_vehicle_id == veh.id,
            WasteRequest.status.in_(["Assigned", "En Route", "Collecting"]),
            WasteRequest.id != req.id,
        )
        .all()
    )
    free_cap = veh.max_capacity_kg - veh.current_load_kg - active_committed
    if free_cap < req.quantity_kg:
        raise HTTPException(
            status_code=400,
            detail=f"Capacity Constraint Blocked: {veh.id} has only {free_cap:.0f} kg free (< {req.quantity_kg:.0f} kg needed).",
        )

    old_veh_id = req.assigned_vehicle_id
    req.assigned_vehicle_id = veh.id
    req.assigned_driver_name = veh.driver_name
    req.status = "Assigned"
    req.assignment_reason = json.dumps({
        "selected_vehicle_id": veh.id,
        "selected_vehicle_type": veh.vehicle_type,
        "summary": f"Manual Override by Admin -> {veh.id}: {payload.reason}",
        "manual_override": True,
    })
    db.add(StatusHistory(request_id=req.id, status="Assigned", updated_by="Administrator (Override)", notes=payload.reason))
    db.commit()

    if old_veh_id and old_veh_id != veh.id:
        old_veh = db.query(Vehicle).filter(Vehicle.id == old_veh_id).first()
        if old_veh:
            optimize_vehicle_route(db, old_veh, recalculation_reason=f"Re-optimized after {req.id} moved to {veh.id}")

    optimize_vehicle_route(db, veh, recalculation_reason=f"Manual override assignment for {req.id}")
    db.refresh(req)
    await ws_manager.broadcast("vehicle_assigned", {"request": serialize_request(req)})
    return serialize_request(req)


@app.patch("/api/requests/{request_id}/status")
async def update_request_status(
    request_id: str,
    payload: StatusUpdatePayload,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    valid_statuses = {"Pending", "Assigned", "En Route", "Collected", "Completed"}
    if payload.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {sorted(valid_statuses)}")

    req = db.query(WasteRequest).filter(WasteRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    prev_status = req.status
    req.status = payload.status
    actor = current_user.full_name if current_user else (req.assigned_driver_name or "Collection Driver")

    if payload.collected_quantity_kg is not None:
        req.collected_quantity_kg = payload.collected_quantity_kg
    elif payload.status in {"Collected", "Completed"} and req.collected_quantity_kg is None:
        req.collected_quantity_kg = req.quantity_kg

    db.add(
        StatusHistory(
            request_id=req.id,
            status=payload.status,
            updated_by=actor,
            notes=payload.notes or f"Status transitioned from {prev_status} to {payload.status}",
        )
    )

    if req.assigned_vehicle_id:
        veh = db.query(Vehicle).filter(Vehicle.id == req.assigned_vehicle_id).first()
        if veh:
            if payload.status == "En Route":
                veh.status = "En Route"
            elif payload.status == "Collected" and prev_status not in {"Collected", "Completed"}:
                collected = req.collected_quantity_kg or req.quantity_kg
                veh.current_load_kg = min(veh.max_capacity_kg, veh.current_load_kg + collected)
                veh.current_lat = req.lat
                veh.current_lng = req.lng
                veh.total_collections += 1
                veh.total_distance_km += 2.4
                if veh.current_load_kg >= veh.max_capacity_kg * 0.92:
                    veh.status = "Capacity Full"
                    db.add(
                        Notification(
                            target_role="admin",
                            category="capacity_warning",
                            title=f"Vehicle {veh.id} Near/At Full Capacity",
                            message=f"{veh.id} load reached {veh.current_load_kg:.0f}/{veh.max_capacity_kg:.0f} kg.",
                            related_id=veh.id,
                        )
                    )
                else:
                    veh.status = "Collecting"
            elif payload.status == "Completed":
                if prev_status not in {"Collected", "Completed"}:
                    collected = req.collected_quantity_kg or req.quantity_kg
                    veh.current_load_kg = min(veh.max_capacity_kg, veh.current_load_kg + collected)
                    veh.total_collections += 1
                db.add(
                    Notification(
                        target_role="all",
                        category="completion",
                        title=f"Collection Completed: {req.id}",
                        message=f"{req.waste_type} ({req.collected_quantity_kg or req.quantity_kg:.0f} kg) at {req.area_zone} completed by {veh.id}.",
                        related_id=req.id,
                    )
                )
            db.commit()
            optimize_vehicle_route(db, veh, recalculation_reason=f"Stop {req.id} marked {payload.status}")

    db.commit()
    db.refresh(req)
    await ws_manager.broadcast("status_updated", serialize_request(req))
    return serialize_request(req)


# -------------------- FLEET / VEHICLES --------------------
@app.get("/api/vehicles")
def list_vehicles(
    status: Optional[str] = None,
    waste_type: Optional[str] = None,
    db: Session = Depends(get_db),
):
    vehicles = db.query(Vehicle).order_by(Vehicle.id).all()
    if status and status != "All":
        vehicles = [v for v in vehicles if v.status == status]
    if waste_type and waste_type != "All":
        vehicles = [v for v in vehicles if waste_type in json.loads(v.compatible_waste_types or "[]")]
    return [serialize_vehicle(v, db) for v in vehicles]


@app.post("/api/vehicles")
async def create_vehicle(payload: VehicleCreate, db: Session = Depends(get_db)):
    vid = payload.id or f"VEH-{100 + db.query(Vehicle).count() + 1}"
    if db.query(Vehicle).filter((Vehicle.id == vid) | (Vehicle.registration_number == payload.registration_number)).first():
        raise HTTPException(status_code=409, detail="Vehicle ID or registration number already exists")

    v = Vehicle(
        id=vid,
        registration_number=payload.registration_number,
        name=payload.name,
        vehicle_type=payload.vehicle_type,
        compatible_waste_types=json.dumps(payload.compatible_waste_types),
        max_capacity_kg=payload.max_capacity_kg,
        current_load_kg=payload.current_load_kg,
        current_lat=payload.current_lat,
        current_lng=payload.current_lng,
        home_depot_lat=payload.current_lat,
        home_depot_lng=payload.current_lng,
        status=payload.status,
        driver_id=payload.driver_id,
        driver_name=payload.driver_name,
        fuel_type=payload.fuel_type,
        fuel_efficiency_km_per_l=payload.fuel_efficiency_km_per_l,
    )
    db.add(v)
    db.commit()
    db.refresh(v)
    data = serialize_vehicle(v, db)
    await ws_manager.broadcast("vehicle_updated", data)
    return data


@app.put("/api/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: str, payload: VehicleUpdate, db: Session = Depends(get_db)):
    v = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    prev_status = v.status
    for field in [
        "name",
        "vehicle_type",
        "max_capacity_kg",
        "current_load_kg",
        "current_lat",
        "current_lng",
        "status",
        "driver_id",
        "driver_name",
        "fuel_type",
        "fuel_efficiency_km_per_l",
    ]:
        val = getattr(payload, field)
        if val is not None:
            setattr(v, field, val)
    if payload.compatible_waste_types is not None:
        v.compatible_waste_types = json.dumps(payload.compatible_waste_types)

    db.commit()
    reassigned = []
    if payload.status and payload.status != prev_status and payload.status in {"Under Maintenance", "Offline", "Capacity Full"}:
        db.add(
            Notification(
                target_role="admin",
                category="breakdown",
                title=f"Vehicle Status Alert: {v.id} is {v.status}",
                message=f"Triggering AI failover reassignment for active requests on {v.id}.",
                related_id=v.id,
            )
        )
        db.commit()
        reassigned = recalculate_for_incident_or_breakdown(db, vehicle_id=v.id, reason=f"Failover: {v.id} -> {v.status}")

    db.refresh(v)
    data = serialize_vehicle(v, db)
    await ws_manager.broadcast("vehicle_updated", {"vehicle": data, "reassigned_vehicles": reassigned})
    return {"vehicle": data, "reassigned_vehicles": reassigned}


@app.post("/api/vehicles/simulate-gps-step")
async def simulate_gps_movement(db: Session = Depends(get_db)):
    """Simulates GPS telemetry movement along active optimized routes."""
    moved = []
    active_plans = db.query(RoutePlan).filter(RoutePlan.is_active == True).all()
    for plan in active_plans:
        veh = db.query(Vehicle).filter(Vehicle.id == plan.vehicle_id).first()
        if not veh or veh.status not in {"Assigned", "En Route", "Collecting"}:
            continue
        waypoints = json.loads(plan.waypoint_order or "[]")
        if not waypoints:
            continue
        target = waypoints[0]
        dlat = target["lat"] - veh.current_lat
        dlng = target["lng"] - veh.current_lng
        dist = math.hypot(dlat, dlng)
        if dist > 0.0015:
            step = 0.35
            veh.current_lat = round(veh.current_lat + dlat * step, 5)
            veh.current_lng = round(veh.current_lng + dlng * step, 5)
            veh.status = "En Route"
            veh.total_distance_km = round(veh.total_distance_km + 0.65, 2)
            moved.append(veh.id)
    db.commit()
    await ws_manager.broadcast("gps_tick", {"moved_vehicles": moved})
    return {"moved_vehicles": moved, "simulation_note": "Simulated GPS telemetry step"}


# -------------------- ROUTES & OPTIMIZATION --------------------
@app.get("/api/routes")
def list_active_routes(db: Session = Depends(get_db)):
    plans = db.query(RoutePlan).filter(RoutePlan.is_active == True).order_by(RoutePlan.vehicle_id).all()
    return {
        "unloading_facility": UNLOADING_FACILITY,
        "routes": [serialize_route(p) for p in plans],
    }


@app.post("/api/routes/optimize/{vehicle_id}")
async def optimize_single_route(vehicle_id: str, db: Session = Depends(get_db)):
    veh = db.query(Vehicle).filter(Vehicle.id == vehicle_id).first()
    if not veh:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    plan = optimize_vehicle_route(db, veh, recalculation_reason="Manual AI Route Re-Optimization Triggered")
    res = serialize_route(plan) if plan else None
    await ws_manager.broadcast("route_recalculated", {"vehicle_id": vehicle_id, "route": res})
    return {"vehicle_id": vehicle_id, "route": res}


@app.post("/api/routes/recalculate-all")
async def recalculate_all(db: Session = Depends(get_db)):
    # Also assign any pending requests if suitable vehicles exist
    pending = db.query(WasteRequest).filter(WasteRequest.status == "Pending").all()
    assigned_ids = []
    for req in pending:
        res = assign_request_smartly(db, req, actor_name="EcoRoute AI Batch Optimizer")
        if res.get("assigned"):
            assigned_ids.append(req.id)

    affected = recalculate_for_incident_or_breakdown(db, reason="Global AI Dynamic Route Optimization")
    await ws_manager.broadcast("route_recalculated", {"affected_vehicles": affected, "newly_assigned": assigned_ids})
    return {"affected_vehicles": affected, "newly_assigned": assigned_ids}


# -------------------- TRAFFIC / ROAD INCIDENTS --------------------
@app.get("/api/incidents")
def list_incidents(db: Session = Depends(get_db)):
    items = db.query(OperationalIssue).order_by(OperationalIssue.created_at.desc()).all()
    return [
        {
            "id": i.id,
            "issue_type": i.issue_type,
            "severity": i.severity,
            "area_zone": i.area_zone,
            "lat": i.lat,
            "lng": i.lng,
            "vehicle_id": i.vehicle_id,
            "reported_by": i.reported_by,
            "description": i.description,
            "traffic_multiplier": i.traffic_multiplier,
            "is_resolved": i.is_resolved,
            "created_at": i.created_at.isoformat() if i.created_at else None,
        }
        for i in items
    ]


@app.post("/api/incidents")
async def create_incident(
    payload: IncidentCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    reporter = current_user.full_name if current_user else "Operations Staff"
    issue = OperationalIssue(
        issue_type=payload.issue_type,
        severity=payload.severity,
        area_zone=payload.area_zone,
        lat=payload.lat,
        lng=payload.lng,
        vehicle_id=payload.vehicle_id,
        reported_by=reporter,
        description=payload.description,
        traffic_multiplier=payload.traffic_multiplier,
    )
    db.add(issue)
    db.add(
        Notification(
            target_role="all",
            category="traffic_delay",
            title=f"{payload.issue_type} Reported in {payload.area_zone}",
            message=f"{payload.description} — AI routes dynamically recalculated.",
            related_id=payload.vehicle_id,
        )
    )
    db.commit()

    affected = recalculate_for_incident_or_breakdown(
        db,
        vehicle_id=payload.vehicle_id,
        reason=f"Dynamic reroute due to {payload.issue_type} at {payload.area_zone}",
    )
    await ws_manager.broadcast("incident_reported", {"area_zone": payload.area_zone, "affected_vehicles": affected})
    return {"incident_id": issue.id, "affected_vehicles": affected}


@app.patch("/api/incidents/{incident_id}/resolve")
async def resolve_incident(incident_id: int, db: Session = Depends(get_db)):
    issue = db.query(OperationalIssue).filter(OperationalIssue.id == incident_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Incident not found")
    issue.is_resolved = True
    db.commit()
    affected = recalculate_for_incident_or_breakdown(db, reason=f"Incident resolved at {issue.area_zone}")
    await ws_manager.broadcast("route_recalculated", {"affected_vehicles": affected})
    return {"resolved": True, "affected_vehicles": affected}


# -------------------- SMART BINS (IOT SIMULATION) --------------------
@app.get("/api/smart-bins")
def list_smart_bins(db: Session = Depends(get_db)):
    bins = db.query(SmartBin).order_by(SmartBin.id).all()
    return [
        {
            "id": b.id,
            "name": b.name,
            "area_zone": b.area_zone,
            "address": b.address,
            "lat": b.lat,
            "lng": b.lng,
            "waste_type": b.waste_type,
            "capacity_kg": b.capacity_kg,
            "fill_level_pct": b.fill_level_pct,
            "auto_request_threshold_pct": b.auto_request_threshold_pct,
            "active_request_id": b.active_request_id,
            "last_ping_at": b.last_ping_at.isoformat() if b.last_ping_at else None,
        }
        for b in bins
    ]


@app.post("/api/smart-bins/simulate-ping")
async def simulate_smart_bin_ping(payload: SmartBinPing, db: Session = Depends(get_db)):
    if payload.bin_id:
        sb = db.query(SmartBin).filter(SmartBin.id == payload.bin_id).first()
    else:
        sb = db.query(SmartBin).filter(SmartBin.fill_level_pct < 80).first() or db.query(SmartBin).first()
    if not sb:
        raise HTTPException(status_code=404, detail="No smart bin found")

    sb.fill_level_pct = payload.fill_level_pct if payload.fill_level_pct is not None else 92.0
    sb.last_ping_at = datetime.now(timezone.utc)
    created_req = None
    ai_res = None

    if sb.fill_level_pct >= sb.auto_request_threshold_pct:
        rid = next_request_id(db)
        qty = round(sb.capacity_kg * (sb.fill_level_pct / 100.0), 1)
        req = WasteRequest(
            id=rid,
            requester_name=f"Smart Bin #{sb.id} (IoT Telemetry)",
            source_type="Smart Bin",
            area_zone=sb.area_zone,
            address=sb.address,
            lat=sb.lat,
            lng=sb.lng,
            waste_type=sb.waste_type,
            quantity_kg=qty,
            priority="High" if sb.fill_level_pct >= 85 else "Medium",
            status="Pending",
            notes=f"Simulated IoT ultrasonic fill sensor alert ({sb.fill_level_pct:.0f}% full).",
        )
        db.add(req)
        db.add(StatusHistory(request_id=rid, status="Pending", updated_by="IoT Smart Bin Gateway", notes=f"Fill level reached {sb.fill_level_pct:.0f}%"))
        sb.active_request_id = rid
        db.commit()
        db.refresh(req)
        ai_res = assign_request_smartly(db, req, actor_name="EcoRoute AI IoT Auto-Dispatch")
        db.refresh(req)
        created_req = serialize_request(req)

    db.commit()
    await ws_manager.broadcast("smart_bin_triggered", {"bin_id": sb.id, "request": created_req})
    return {"bin_id": sb.id, "fill_level_pct": sb.fill_level_pct, "request": created_req, "ai_assignment": ai_res}


# -------------------- ANALYTICS, REPORTS, NOTIFICATIONS, DEMO --------------------
@app.get("/api/analytics/dashboard")
def dashboard_analytics(db: Session = Depends(get_db)):
    reqs = db.query(WasteRequest).all()
    vehicles = db.query(Vehicle).all()
    fuel_data = compute_fuel_and_emissions(db)

    status_counts = {"Pending": 0, "Assigned": 0, "En Route": 0, "Collected": 0, "Completed": 0}
    area_counts: Dict[str, Dict[str, Any]] = {}
    waste_type_counts: Dict[str, float] = {}

    for r in reqs:
        status_counts[r.status] = status_counts.get(r.status, 0) + 1
        if r.area_zone not in area_counts:
            area_counts[r.area_zone] = {"area": r.area_zone, "requests": 0, "total_kg": 0.0}
        area_counts[r.area_zone]["requests"] += 1
        area_counts[r.area_zone]["total_kg"] = round(area_counts[r.area_zone]["total_kg"] + r.quantity_kg, 1)
        waste_type_counts[r.waste_type] = round(waste_type_counts.get(r.waste_type, 0.0) + r.quantity_kg, 1)

    available_v = sum(1 for v in vehicles if v.status == "Available")
    active_v = sum(1 for v in vehicles if v.status in {"Assigned", "En Route", "Collecting"})
    maint_v = sum(1 for v in vehicles if v.status == "Under Maintenance")
    full_v = sum(1 for v in vehicles if v.status == "Capacity Full")

    return {
        "kpis": {
            "total_requests": len(reqs),
            "pending_requests": status_counts["Pending"],
            "assigned_requests": status_counts["Assigned"],
            "en_route_collections": status_counts["En Route"],
            "collected_collections": status_counts["Collected"],
            "completed_collections": status_counts["Completed"],
            "available_vehicles": available_v,
            "active_vehicles": active_v,
            "maintenance_vehicles": maint_v,
            "capacity_full_vehicles": full_v,
            "total_vehicles": len(vehicles),
            "total_waste_collected_kg": fuel_data["summary"]["total_waste_collected_kg"],
            "total_distance_travelled_km": fuel_data["summary"]["total_optimized_distance_km"],
            "estimated_fuel_used_l": fuel_data["summary"]["estimated_fuel_used_l"],
            "estimated_fuel_saved_l": fuel_data["summary"]["estimated_fuel_saved_l"],
            "estimated_co2_reduction_kg": fuel_data["summary"]["estimated_co2_reduced_kg"],
            "estimated_cost_saved_inr": fuel_data["summary"]["estimated_operating_cost_saved_inr"],
        },
        "charts": {
            "requests_by_area": list(area_counts.values()),
            "status_distribution": [{"name": k, "value": v} for k, v in status_counts.items()],
            "waste_by_type": [{"type": k, "kg": v} for k, v in waste_type_counts.items()],
            "vehicle_utilization": [
                {
                    "vehicle_id": v.id,
                    "name": v.name,
                    "utilization_pct": round((v.current_load_kg / max(1.0, v.max_capacity_kg)) * 100, 1),
                    "load_kg": v.current_load_kg,
                    "capacity_kg": v.max_capacity_kg,
                }
                for v in vehicles
            ],
            "daily_performance": [
                {"day": "Mon", "completed": 18, "pending": 2, "efficiency_pct": 89},
                {"day": "Tue", "completed": 21, "pending": 3, "efficiency_pct": 91},
                {"day": "Wed", "completed": 24, "pending": 1, "efficiency_pct": 94},
                {"day": "Thu", "completed": 19, "pending": 2, "efficiency_pct": 90},
                {"day": "Fri", "completed": 26, "pending": 2, "efficiency_pct": 95},
                {"day": "Sat", "completed": 28, "pending": 1, "efficiency_pct": 96},
                {"day": "Today", "completed": status_counts["Completed"] + status_counts["Collected"], "pending": status_counts["Pending"], "efficiency_pct": 93},
            ],
            "requests_over_time": [
                {"time": "06:00", "requests": 3},
                {"time": "08:00", "requests": 7},
                {"time": "10:00", "requests": 12},
                {"time": "12:00", "requests": 9},
                {"time": "14:00", "requests": 11},
                {"time": "16:00", "requests": 8},
                {"time": "Now", "requests": len(reqs)},
            ],
            "weekly_fuel_co2": fuel_data["weekly_trend"],
        },
        "data_label": "Demo & Simulated Telemetry Data + Live Application Database",
    }


@app.get("/api/analytics/fuel-emissions")
def fuel_emission_analytics(db: Session = Depends(get_db)):
    return compute_fuel_and_emissions(db)


@app.get("/api/reports/summary")
def reports_summary(db: Session = Depends(get_db)):
    reqs = db.query(WasteRequest).order_by(WasteRequest.created_at.desc()).all()
    vehicles = db.query(Vehicle).order_by(Vehicle.id).all()
    fuel = compute_fuel_and_emissions(db)
    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "data_disclaimer": "Simulated & prototype operational dataset for SIH 2026 demonstration",
        "waste_collection_report": [serialize_request(r) for r in reqs],
        "vehicle_utilization_report": fuel["vehicle_reports"],
        "route_optimization_report": fuel["route_reports"],
        "environmental_economic_summary": fuel["summary"],
        "fleet_snapshot": [serialize_vehicle(v, db) for v in vehicles],
    }


@app.get("/api/notifications")
def get_notifications(role: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Notification)
    if role and role != "admin":
        q = q.filter(Notification.target_role.in_(["all", role]))
    items = q.order_by(Notification.created_at.desc()).limit(40).all()
    return [
        {
            "id": n.id,
            "target_role": n.target_role,
            "category": n.category,
            "title": n.title,
            "message": n.message,
            "related_id": n.related_id,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat() if n.created_at else None,
        }
        for n in items
    ]


@app.patch("/api/notifications/read-all")
def mark_all_notifications_read(db: Session = Depends(get_db)):
    db.query(Notification).update({Notification.is_read: True})
    db.commit()
    return {"ok": True}


@app.post("/api/demo/reset")
async def reset_demo_data(db: Session = Depends(get_db)):
    seed_database(db, force=True)
    await ws_manager.broadcast("demo_reset", {"message": "Demo dataset reset to SIH 2026 baseline"})
    return {"reset": True, "message": "Demo database reset successfully"}

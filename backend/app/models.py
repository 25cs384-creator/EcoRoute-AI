from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from .database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    full_name = Column(String(120), nullable=False)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(32), nullable=False, default="household")  # admin, household, driver, team
    phone = Column(String(32), default="")
    organization = Column(String(120), default="")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String(32), primary_key=True, index=True)  # e.g. VEH-101
    registration_number = Column(String(32), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    vehicle_type = Column(String(64), nullable=False)
    compatible_waste_types = Column(Text, nullable=False)  # JSON list
    max_capacity_kg = Column(Float, nullable=False, default=1500.0)
    current_load_kg = Column(Float, nullable=False, default=0.0)
    current_lat = Column(Float, nullable=False)
    current_lng = Column(Float, nullable=False)
    home_depot_lat = Column(Float, nullable=False)
    home_depot_lng = Column(Float, nullable=False)
    status = Column(String(32), nullable=False, default="Available")
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    driver_name = Column(String(120), default="Unassigned")
    fuel_type = Column(String(32), default="Diesel")  # Diesel, CNG, Electric
    fuel_efficiency_km_per_l = Column(Float, default=5.2)  # km per liter (or equivalent)
    total_distance_km = Column(Float, default=0.0)
    total_collections = Column(Integer, default=0)
    last_updated = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    requests = relationship("WasteRequest", back_populates="assigned_vehicle")
    routes = relationship("RoutePlan", back_populates="vehicle", order_by="desc(RoutePlan.version)")


class WasteRequest(Base):
    __tablename__ = "waste_requests"

    id = Column(String(32), primary_key=True, index=True)  # REQ-2026-0001
    requester_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    requester_name = Column(String(120), nullable=False)
    source_type = Column(String(32), nullable=False, default="Household")  # Household, Business, Smart Bin, Municipal System
    area_zone = Column(String(80), nullable=False, default="Central Zone")
    address = Column(String(255), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    waste_type = Column(String(48), nullable=False)  # Organic, Recyclable, General, E-Waste, Hazardous, Construction
    quantity_kg = Column(Float, nullable=False)
    priority = Column(String(24), nullable=False, default="Medium")  # Low, Medium, High, Critical
    status = Column(String(32), nullable=False, default="Pending")  # Pending, Assigned, En Route, Collected, Completed
    notes = Column(Text, default="")
    assigned_vehicle_id = Column(String(32), ForeignKey("vehicles.id"), nullable=True)
    assigned_driver_name = Column(String(120), nullable=True)
    assignment_reason = Column(Text, nullable=True)  # JSON explanation
    collected_quantity_kg = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    assigned_vehicle = relationship("Vehicle", back_populates="requests")
    history = relationship("StatusHistory", back_populates="request", order_by="StatusHistory.timestamp")


class StatusHistory(Base):
    __tablename__ = "status_history"

    id = Column(Integer, primary_key=True, index=True)
    request_id = Column(String(32), ForeignKey("waste_requests.id"), nullable=False)
    status = Column(String(32), nullable=False)
    updated_by = Column(String(120), nullable=False)
    notes = Column(Text, default="")
    timestamp = Column(DateTime(timezone=True), default=utcnow)

    request = relationship("WasteRequest", back_populates="history")


class RoutePlan(Base):
    __tablename__ = "route_plans"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(String(32), ForeignKey("vehicles.id"), nullable=False)
    version = Column(Integer, nullable=False, default=1)
    is_active = Column(Boolean, default=True)
    waypoint_order = Column(Text, nullable=False)  # JSON list
    polyline_coords = Column(Text, nullable=False)  # JSON list of [lat, lng]
    previous_polyline_coords = Column(Text, nullable=True)
    previous_distance_km = Column(Float, nullable=True)
    total_distance_km = Column(Float, nullable=False, default=0.0)
    conventional_distance_km = Column(Float, nullable=False, default=0.0)
    estimated_duration_min = Column(Float, nullable=False, default=0.0)
    traffic_level = Column(String(32), default="Moderate")
    road_condition = Column(String(32), default="Clear")
    recalculation_reason = Column(String(255), default="Initial AI route optimization")
    unloading_point_name = Column(String(120), default="Municipal Material Recovery & Composting Facility")
    unloading_lat = Column(Float, default=12.9850)
    unloading_lng = Column(Float, default=77.6100)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    vehicle = relationship("Vehicle", back_populates="routes")


class OperationalIssue(Base):
    __tablename__ = "operational_issues"

    id = Column(Integer, primary_key=True, index=True)
    issue_type = Column(String(64), nullable=False)
    severity = Column(String(24), nullable=False, default="Medium")
    area_zone = Column(String(80), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    vehicle_id = Column(String(32), nullable=True)
    reported_by = Column(String(120), nullable=False)
    description = Column(Text, nullable=False)
    traffic_multiplier = Column(Float, default=1.35)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    target_role = Column(String(32), default="all")
    target_user_id = Column(Integer, nullable=True)
    category = Column(String(48), nullable=False)
    title = Column(String(160), nullable=False)
    message = Column(Text, nullable=False)
    related_id = Column(String(48), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class SmartBin(Base):
    __tablename__ = "smart_bins"

    id = Column(String(32), primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    area_zone = Column(String(80), nullable=False)
    address = Column(String(255), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    waste_type = Column(String(48), nullable=False)
    capacity_kg = Column(Float, default=200.0)
    fill_level_pct = Column(Float, default=45.0)
    auto_request_threshold_pct = Column(Float, default=80.0)
    active_request_id = Column(String(32), nullable=True)
    last_ping_at = Column(DateTime(timezone=True), default=utcnow)

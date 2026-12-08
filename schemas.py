from typing import Any, List, Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    identifier: str  # email or username
    password: str
    role: Optional[str] = None


class RegisterRequest(BaseModel):
    username: str
    email: str
    full_name: str
    password: str
    role: str = "household"
    phone: str = ""
    organization: str = ""


class ForgotPasswordRequest(BaseModel):
    email: str
    new_password: Optional[str] = None


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: str
    phone: str
    organization: str


class WasteRequestCreate(BaseModel):
    requester_name: Optional[str] = None
    source_type: str = "Household"
    area_zone: str = "Indiranagar"
    address: str
    lat: float
    lng: float
    waste_type: str
    quantity_kg: float = Field(..., gt=0, le=10000)
    priority: str = "Medium"
    notes: str = ""
    auto_assign: bool = True


class WasteRequestUpdate(BaseModel):
    priority: Optional[str] = None
    waste_type: Optional[str] = None
    quantity_kg: Optional[float] = None
    address: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    collected_quantity_kg: Optional[float] = None


class StatusUpdatePayload(BaseModel):
    status: str
    collected_quantity_kg: Optional[float] = None
    notes: str = ""


class ManualAssignPayload(BaseModel):
    vehicle_id: str
    reason: str = "Manual administrator override"


class VehicleCreate(BaseModel):
    id: Optional[str] = None
    registration_number: str
    name: str
    vehicle_type: str
    compatible_waste_types: List[str]
    max_capacity_kg: float = Field(..., gt=0)
    current_load_kg: float = Field(0.0, ge=0)
    current_lat: float = 12.9716
    current_lng: float = 77.5946
    status: str = "Available"
    driver_id: Optional[int] = None
    driver_name: str = "Unassigned"
    fuel_type: str = "Diesel"
    fuel_efficiency_km_per_l: float = 5.0


class VehicleUpdate(BaseModel):
    name: Optional[str] = None
    vehicle_type: Optional[str] = None
    compatible_waste_types: Optional[List[str]] = None
    max_capacity_kg: Optional[float] = None
    current_load_kg: Optional[float] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    status: Optional[str] = None
    driver_id: Optional[int] = None
    driver_name: Optional[str] = None
    fuel_type: Optional[str] = None
    fuel_efficiency_km_per_l: Optional[float] = None


class IncidentCreate(BaseModel):
    issue_type: str
    severity: str = "High"
    area_zone: str
    lat: float
    lng: float
    vehicle_id: Optional[str] = None
    description: str
    traffic_multiplier: float = 1.65


class SmartBinPing(BaseModel):
    bin_id: Optional[str] = None
    fill_level_pct: Optional[float] = None

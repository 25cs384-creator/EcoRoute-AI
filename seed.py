import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from .auth import hash_password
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
from .ai_optimizer import optimize_vehicle_route


def seed_database(db: Session, force: bool = False):
    if force:
        db.query(StatusHistory).delete()
        db.query(RoutePlan).delete()
        db.query(Notification).delete()
        db.query(OperationalIssue).delete()
        db.query(SmartBin).delete()
        db.query(WasteRequest).delete()
        db.query(Vehicle).delete()
        db.query(User).delete()
        db.commit()

    if db.query(User).count() > 0:
        return

    now = datetime.now(timezone.utc)

    # 1. Users for all 4 roles
    users = [
        User(
            username="admin",
            email="admin@ecoroute.in",
            full_name="Ananya Rao (Municipal Commissioner)",
            password_hash=hash_password("admin123"),
            role="admin",
            phone="+91-98450-11001",
            organization="Bengaluru Municipal Waste Authority",
        ),
        User(
            username="citizen",
            email="citizen@ecoroute.in",
            full_name="Rohan Mehta (GreenLeaf Cafe & Residence)",
            password_hash=hash_password("citizen123"),
            role="household",
            phone="+91-98450-22002",
            organization="GreenLeaf Enterprises",
        ),
        User(
            username="driver1",
            email="driver1@ecoroute.in",
            full_name="Karthik Gowda",
            password_hash=hash_password("driver123"),
            role="driver",
            phone="+91-98450-33003",
            organization="Municipal Fleet Unit A",
        ),
        User(
            username="driver2",
            email="driver2@ecoroute.in",
            full_name="Suresh Nair",
            password_hash=hash_password("driver123"),
            role="driver",
            phone="+91-98450-33004",
            organization="Municipal Fleet Unit B",
        ),
        User(
            username="driver3",
            email="driver3@ecoroute.in",
            full_name="Deepak Verma",
            password_hash=hash_password("driver123"),
            role="driver",
            phone="+91-98450-33005",
            organization="Municipal Fleet Unit C",
        ),
        User(
            username="team",
            email="team@ecoroute.in",
            full_name="Priya Sharma (Zone Coordinator)",
            password_hash=hash_password("team123"),
            role="team",
            phone="+91-98450-44004",
            organization="Municipal Collection Operations Team",
        ),
    ]
    db.add_all(users)
    db.commit()

    driver1 = db.query(User).filter(User.username == "driver1").first()
    driver2 = db.query(User).filter(User.username == "driver2").first()
    driver3 = db.query(User).filter(User.username == "driver3").first()
    citizen = db.query(User).filter(User.username == "citizen").first()

    # 2. Fleet Vehicles (diverse capacities, locations, fuel types, waste compatibility)
    vehicles = [
        Vehicle(
            id="VEH-101",
            registration_number="KA-01-ER-1010",
            name="EcoCompactor Alpha",
            vehicle_type="Compactor Truck",
            compatible_waste_types=json.dumps(["General", "Recyclable"]),
            max_capacity_kg=2500.0,
            current_load_kg=620.0,
            current_lat=12.9718,
            current_lng=77.6412,
            home_depot_lat=12.9780,
            home_depot_lng=77.6400,
            status="En Route",
            driver_id=driver1.id,
            driver_name=driver1.full_name,
            fuel_type="CNG",
            fuel_efficiency_km_per_l=6.2,
            total_distance_km=42.5,
            total_collections=9,
        ),
        Vehicle(
            id="VEH-102",
            registration_number="KA-01-ER-2045",
            name="BioGreen Organic Tipper",
            vehicle_type="Organic Tipper",
            compatible_waste_types=json.dumps(["Organic", "General"]),
            max_capacity_kg=1800.0,
            current_load_kg=350.0,
            current_lat=12.9352,
            current_lng=77.6245,
            home_depot_lat=12.9300,
            home_depot_lng=77.6200,
            status="Assigned",
            driver_id=driver2.id,
            driver_name=driver2.full_name,
            fuel_type="Diesel",
            fuel_efficiency_km_per_l=5.4,
            total_distance_km=36.0,
            total_collections=7,
        ),
        Vehicle(
            id="VEH-103",
            registration_number="KA-01-ER-3088",
            name="VoltHaul EV Mini-Loader",
            vehicle_type="Electric Mini-Loader",
            compatible_waste_types=json.dumps(["Recyclable", "E-Waste", "Organic"]),
            max_capacity_kg=950.0,
            current_load_kg=120.0,
            current_lat=12.9760,
            current_lng=77.5993,
            home_depot_lat=12.9750,
            home_depot_lng=77.5950,
            status="Available",
            driver_id=driver3.id,
            driver_name=driver3.full_name,
            fuel_type="Electric",
            fuel_efficiency_km_per_l=14.0,
            total_distance_km=28.4,
            total_collections=6,
        ),
        Vehicle(
            id="VEH-104",
            registration_number="KA-01-ER-4012",
            name="HazMat Shield Van",
            vehicle_type="Hazardous & E-Waste Van",
            compatible_waste_types=json.dumps(["Hazardous", "E-Waste"]),
            max_capacity_kg=1100.0,
            current_load_kg=210.0,
            current_lat=12.9121,
            current_lng=77.6446,
            home_depot_lat=12.9100,
            home_depot_lng=77.6400,
            status="Available",
            driver_id=driver2.id,
            driver_name="Vikram Shetty",
            fuel_type="CNG",
            fuel_efficiency_km_per_l=7.1,
            total_distance_km=19.2,
            total_collections=4,
        ),
        Vehicle(
            id="VEH-105",
            registration_number="KA-01-ER-5099",
            name="Heavy Multi-Carrier 05",
            vehicle_type="Multi-Compartment Carrier",
            compatible_waste_types=json.dumps(["General", "Organic", "Recyclable", "Construction"]),
            max_capacity_kg=3200.0,
            current_load_kg=2950.0,
            current_lat=12.9279,
            current_lng=77.5831,
            home_depot_lat=12.9250,
            home_depot_lng=77.5800,
            status="Capacity Full",
            driver_id=driver1.id,
            driver_name="Manoj Kumar",
            fuel_type="Diesel",
            fuel_efficiency_km_per_l=4.5,
            total_distance_km=51.8,
            total_collections=11,
        ),
        Vehicle(
            id="VEH-106",
            registration_number="KA-01-ER-6033",
            name="Metro Hauler 06",
            vehicle_type="Compactor Truck",
            compatible_waste_types=json.dumps(["General", "Construction", "Recyclable"]),
            max_capacity_kg=2800.0,
            current_load_kg=0.0,
            current_lat=12.9698,
            current_lng=77.7499,
            home_depot_lat=12.9698,
            home_depot_lng=77.7499,
            status="Under Maintenance",
            driver_id=None,
            driver_name="Arjun Das (Maintenance)",
            fuel_type="Diesel",
            fuel_efficiency_km_per_l=4.8,
            total_distance_km=15.0,
            total_collections=3,
        ),
    ]
    db.add_all(vehicles)
    db.commit()

    # 3. Active Traffic / Road Incidents
    issues = [
        OperationalIssue(
            issue_type="Traffic Jam",
            severity="High",
            area_zone="Silk Board / HSR",
            lat=12.9177,
            lng=77.6238,
            reported_by="Municipal Traffic Feed (Simulated)",
            description="Heavy morning bottleneck near Outer Ring Road junction (+55% travel time).",
            traffic_multiplier=1.55,
            is_resolved=False,
        ),
        OperationalIssue(
            issue_type="Roadblock",
            severity="Critical",
            area_zone="MG Road Metro Corridor",
            lat=12.9756,
            lng=77.6066,
            reported_by="Priya Sharma (Zone Coordinator)",
            description="Utility trench repair blocking 1 lane; heavy trucks advised to detour.",
            traffic_multiplier=1.95,
            is_resolved=False,
        ),
    ]
    db.add_all(issues)
    db.commit()

    # 4. Preloaded Waste Collection Requests (mix of Pending, Assigned, En Route, Collected, Completed)
    reqs = [
        WasteRequest(
            id="REQ-2026-0001",
            requester_id=citizen.id,
            requester_name="Rohan Mehta (GreenLeaf Cafe)",
            source_type="Business",
            area_zone="Indiranagar",
            address="100 Feet Road, HAL 2nd Stage, Indiranagar",
            lat=12.9784,
            lng=77.6408,
            waste_type="General",
            quantity_kg=240.0,
            priority="High",
            status="En Route",
            notes="Rear service gate open; commercial dry & mixed packaging.",
            assigned_vehicle_id="VEH-101",
            assigned_driver_name=driver1.full_name,
            assignment_reason=json.dumps({
                "selected_vehicle_id": "VEH-101",
                "summary": "Selected VEH-101 (Compactor Truck, CNG) — 0.74 km away, 1880 kg free capacity, compatible with General waste.",
            }),
            created_at=now - timedelta(hours=3),
        ),
        WasteRequest(
            id="REQ-2026-0002",
            requester_id=None,
            requester_name="Smart Bin #SB-104 (Ulsoor Lake)",
            source_type="Smart Bin",
            area_zone="Ulsoor",
            address="Ulsoor Lake Promenade Gate 2",
            lat=12.9817,
            lng=77.6285,
            waste_type="Recyclable",
            quantity_kg=160.0,
            priority="Medium",
            status="Assigned",
            notes="IoT fill sensor triggered at 88% capacity.",
            assigned_vehicle_id="VEH-101",
            assigned_driver_name=driver1.full_name,
            assignment_reason=json.dumps({
                "selected_vehicle_id": "VEH-101",
                "summary": "Grouped onto VEH-101 active corridor to minimize backtracking.",
            }),
            created_at=now - timedelta(hours=2, minutes=20),
        ),
        WasteRequest(
            id="REQ-2026-0003",
            requester_id=citizen.id,
            requester_name="Koramangala Fresh Mart",
            source_type="Business",
            area_zone="Koramangala",
            address="80 Feet Road, 4th Block, Koramangala",
            lat=12.9345,
            lng=77.6265,
            waste_type="Organic",
            quantity_kg=420.0,
            priority="Critical",
            status="Assigned",
            notes="Perishable market produce waste — urgent pickup required before noon.",
            assigned_vehicle_id="VEH-102",
            assigned_driver_name=driver2.full_name,
            assignment_reason=json.dumps({
                "selected_vehicle_id": "VEH-102",
                "summary": "Selected VEH-102 (Organic Tipper) — 0.23 km away with 1450 kg free capacity.",
            }),
            created_at=now - timedelta(hours=2),
        ),
        WasteRequest(
            id="REQ-2026-0004",
            requester_id=None,
            requester_name="Smart Bin #SB-208 (HSR Sector 2)",
            source_type="Smart Bin",
            area_zone="HSR Layout",
            address="27th Main Road, Sector 2, HSR Layout",
            lat=12.9128,
            lng=77.6387,
            waste_type="Organic",
            quantity_kg=185.0,
            priority="High",
            status="Assigned",
            notes="Automated smart bin overflow alert (91% full).",
            assigned_vehicle_id="VEH-102",
            assigned_driver_name=driver2.full_name,
            assignment_reason=json.dumps({
                "selected_vehicle_id": "VEH-102",
                "summary": "Selected VEH-102 (Organic Tipper) — compatible with Organic waste and on southern sector route.",
            }),
            created_at=now - timedelta(hours=1, minutes=45),
        ),
        WasteRequest(
            id="REQ-2026-0005",
            requester_id=citizen.id,
            requester_name="Apex Electronics Hub",
            source_type="Business",
            area_zone="MG Road",
            address="Church Street, Off MG Road",
            lat=12.9749,
            lng=77.6048,
            waste_type="E-Waste",
            quantity_kg=140.0,
            priority="High",
            status="Pending",
            notes="Discarded server batteries, circuit boards & monitors; needs E-Waste certified carrier.",
            created_at=now - timedelta(minutes=50),
        ),
        WasteRequest(
            id="REQ-2026-0006",
            requester_id=citizen.id,
            requester_name="Meera Krishnan",
            source_type="Household",
            area_zone="Jayanagar",
            address="11th Main, 4th Block, Jayanagar",
            lat=12.9298,
            lng=77.5844,
            waste_type="Recyclable",
            quantity_kg=85.0,
            priority="Low",
            status="Pending",
            notes="Segregated cardboard boxes and PET bottles.",
            created_at=now - timedelta(minutes=35),
        ),
        WasteRequest(
            id="REQ-2026-0007",
            requester_id=None,
            requester_name="Municipal Health Clinic #4",
            source_type="Municipal System",
            area_zone="Domlur",
            address="Intermediate Ring Road, Domlur",
            lat=12.9609,
            lng=77.6387,
            waste_type="Hazardous",
            quantity_kg=95.0,
            priority="Critical",
            status="Pending",
            notes="Sealed chemical & battery waste containers — requires Hazardous Van.",
            created_at=now - timedelta(minutes=20),
        ),
        WasteRequest(
            id="REQ-2026-0008",
            requester_id=citizen.id,
            requester_name="Rohan Mehta (GreenLeaf Cafe)",
            source_type="Business",
            area_zone="Indiranagar",
            address="12th Main Road, Indiranagar",
            lat=12.9708,
            lng=77.6380,
            waste_type="Recyclable",
            quantity_kg=110.0,
            priority="Medium",
            status="Completed",
            collected_quantity_kg=112.0,
            notes="Glass jars and clean paper packaging.",
            assigned_vehicle_id="VEH-101",
            assigned_driver_name=driver1.full_name,
            created_at=now - timedelta(hours=6),
        ),
        WasteRequest(
            id="REQ-2026-0009",
            requester_id=None,
            requester_name="Municipal Park Wing",
            source_type="Municipal System",
            area_zone="Cubbon Park",
            address="Kasturba Road Gate, Cubbon Park",
            lat=12.9763,
            lng=77.5929,
            waste_type="Organic",
            quantity_kg=310.0,
            priority="Medium",
            status="Completed",
            collected_quantity_kg=305.0,
            notes="Garden trimmings and compostable leaf litter.",
            assigned_vehicle_id="VEH-103",
            assigned_driver_name=driver3.full_name,
            created_at=now - timedelta(hours=5),
        ),
        WasteRequest(
            id="REQ-2026-0010",
            requester_id=citizen.id,
            requester_name="Shanti Apartments",
            source_type="Household",
            area_zone="Whitefield",
            address="ITPL Main Road, Whitefield",
            lat=12.9698,
            lng=77.7210,
            waste_type="General",
            quantity_kg=290.0,
            priority="Medium",
            status="Collected",
            collected_quantity_kg=288.0,
            notes="Morning community bin clearance.",
            assigned_vehicle_id="VEH-105",
            assigned_driver_name="Manoj Kumar",
            created_at=now - timedelta(hours=4),
        ),
    ]
    db.add_all(reqs)
    db.commit()

    # Status history entries
    for r in reqs:
        db.add(StatusHistory(request_id=r.id, status="Pending", updated_by=r.requester_name, notes="Request logged in EcoRoute AI"))
        if r.status in {"Assigned", "En Route", "Collected", "Completed"}:
            db.add(StatusHistory(request_id=r.id, status="Assigned", updated_by="EcoRoute AI Engine", notes=f"Assigned to {r.assigned_vehicle_id}"))
        if r.status in {"En Route", "Collected", "Completed"}:
            db.add(StatusHistory(request_id=r.id, status="En Route", updated_by=r.assigned_driver_name or "Driver", notes="Vehicle departed toward pickup point"))
        if r.status in {"Collected", "Completed"}:
            db.add(StatusHistory(request_id=r.id, status="Collected", updated_by=r.assigned_driver_name or "Driver", notes=f"Collected {r.collected_quantity_kg or r.quantity_kg} kg"))
        if r.status == "Completed":
            db.add(StatusHistory(request_id=r.id, status="Completed", updated_by=r.assigned_driver_name or "Driver", notes="Delivered and verified at recovery facility"))
    db.commit()

    # 5. Generate initial AI optimized routes for active vehicles
    veh101 = db.query(Vehicle).filter(Vehicle.id == "VEH-101").first()
    veh102 = db.query(Vehicle).filter(Vehicle.id == "VEH-102").first()
    optimize_vehicle_route(db, veh101, recalculation_reason="Initial AI Route Optimization (Indiranagar-Ulsoor Corridor)")
    optimize_vehicle_route(db, veh102, recalculation_reason="Initial AI Route Optimization (Koramangala-HSR Organic Loop)")

    # 6. Smart Bins (IoT Simulated)
    smart_bins = [
        SmartBin(id="SB-104", name="Ulsoor Lake Bin #104", area_zone="Ulsoor", address="Ulsoor Lake Promenade Gate 2", lat=12.9817, lng=77.6285, waste_type="Recyclable", capacity_kg=200.0, fill_level_pct=88.0, active_request_id="REQ-2026-0002"),
        SmartBin(id="SB-208", name="HSR Sector 2 Bin #208", area_zone="HSR Layout", address="27th Main Road, Sector 2", lat=12.9128, lng=77.6387, waste_type="Organic", capacity_kg=220.0, fill_level_pct=91.0, active_request_id="REQ-2026-0004"),
        SmartBin(id="SB-312", name="Brigade Road Smart Bin #312", area_zone="MG Road", address="Brigade Road Junction", lat=12.9726, lng=77.6075, waste_type="General", capacity_kg=180.0, fill_level_pct=64.0),
        SmartBin(id="SB-415", name="Indiranagar Metro Bin #415", area_zone="Indiranagar", address="CMH Road Metro Exit", lat=12.9783, lng=77.6386, waste_type="Recyclable", capacity_kg=200.0, fill_level_pct=73.0),
        SmartBin(id="SB-519", name="Jayanagar Market Bin #519", area_zone="Jayanagar", address="Jayanagar Shopping Complex", lat=12.9292, lng=77.5835, waste_type="Organic", capacity_kg=250.0, fill_level_pct=58.0),
    ]
    db.add_all(smart_bins)

    # 7. Notifications
    notifs = [
        Notification(
            target_role="admin",
            category="new_request",
            title="Critical Hazardous Request Pending",
            message="REQ-2026-0007 (Hazardous, 95 kg) at Domlur requires AI assignment to HazMat-compatible vehicle.",
            related_id="REQ-2026-0007",
        ),
        Notification(
            target_role="admin",
            category="capacity_warning",
            title="VEH-105 Capacity Full Alert",
            message="Heavy Multi-Carrier 05 is at 92% load (2950/3200 kg) and marked Capacity Full.",
            related_id="VEH-105",
        ),
        Notification(
            target_role="driver",
            category="traffic_delay",
            title="Traffic Alert: MG Road & Silk Board",
            message="Active roadblock at MG Road Metro Corridor and heavy jam at Silk Board. AI routes adjusted.",
            related_id="VEH-101",
        ),
        Notification(
            target_role="household",
            category="route_change",
            title="VEH-101 En Route to GreenLeaf Cafe",
            message="Your request REQ-2026-0001 is currently En Route with driver Karthik Gowda.",
            related_id="REQ-2026-0001",
        ),
    ]
    db.add_all(notifs)
    db.commit()

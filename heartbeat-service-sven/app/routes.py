from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .database import get_db
from .models import Heartbeat
from .schemas import HeartbeatCreate, HeartbeatResponse
from datetime import datetime, timezone, timedelta
from .schemas import ServiceStatus
from fastapi import APIRouter, Depends, HTTPException

router = APIRouter()

SERVICES = [
    "room-service",
    "booking-service",
    "user-service",
    "review-service",
    "notification-service",
    "log-service"
]
HEARTBEAT_TIMEOUT = 90

def get_service_status(db: Session, service_name: str):
    heartbeat = (
        db.query(Heartbeat)
        .filter(Heartbeat.service_name == service_name)
        .order_by(Heartbeat.timestamp.desc(), Heartbeat.id.desc())
        .first()
    )

    if heartbeat is None:
        return ServiceStatus(
            service_name=service_name,
            status="DOWN"
        )

    expired = (
        datetime.now(timezone.utc) - heartbeat.timestamp
        > timedelta(seconds=HEARTBEAT_TIMEOUT)
    )

    return ServiceStatus(
        service_name=service_name,
        status="DOWN" if expired else heartbeat.status,
        response_time_ms=heartbeat.response_time_ms,
        last_heartbeat=heartbeat.timestamp
    )

@router.get("/services", response_model=list[ServiceStatus])
def get_services(db: Session = Depends(get_db)):
    return [
        get_service_status(db, service_name)
        for service_name in SERVICES
    ]

@router.post("/heartbeats", response_model=HeartbeatResponse, status_code=201)
def create_heartbeat(
    data: HeartbeatCreate,
    db: Session = Depends(get_db)
):
    heartbeat = Heartbeat(**data.model_dump())
    db.add(heartbeat)
    db.commit()
    db.refresh(heartbeat)
    return heartbeat

@router.get("/services/{name}", response_model=ServiceStatus)
def get_service(
    name: str,
    db: Session = Depends(get_db)
):
    if name not in SERVICES:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )
    return get_service_status(db, name)

@router.get("/services/{name}/history", response_model=list[HeartbeatResponse])
def get_service_history(
    name: str,
    db: Session = Depends(get_db)
):
    if name not in SERVICES:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    return (
        db.query(Heartbeat)
        .filter(Heartbeat.service_name == name)
        .order_by(Heartbeat.timestamp.desc(), Heartbeat.id.desc())
        .all()
    )
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

class HeartbeatCreate(BaseModel):
    service_name: str = Field(
        alias="imeStoritve",
        min_length=1,
        max_length=100
    )
    status: Literal["UP", "DOWN"]
    response_time_ms: int = Field(
        alias="odzivniCasMs",
        ge=0
    )

class HeartbeatResponse(HeartbeatCreate):
    id: int
    timestamp: datetime
    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )

class ServiceStatus(BaseModel):
    service_name: str = Field(alias="imeStoritve")
    status: Literal["UP", "DOWN"]
    response_time_ms: int | None = Field(
        default=None,
        alias="odzivniCasMs"
    )
    last_heartbeat: datetime | None = Field(
        default=None,
        alias="zadnjiHeartbeat"
    )
    model_config = ConfigDict(populate_by_name=True)
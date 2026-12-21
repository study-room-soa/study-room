from sqlalchemy import Column, Integer, String, DateTime, func
from .database import Base

class Heartbeat(Base):
    __tablename__ = "heartbeats"
    id = Column(Integer, primary_key=True)
    service_name = Column(String(100), nullable=False)
    status = Column(String(10), nullable=False)
    response_time_ms = Column(Integer, nullable=False)
    timestamp = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
from fastapi import FastAPI
from .database import Base, engine
from . import models
from .routes import router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Heartbeat Service - Sven")
app.include_router(router)
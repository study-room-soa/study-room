from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exception_handlers import http_exception_handler
from .database import Base, engine
from . import models
from .routes import router
from .clients import client
from .middleware import logging_middleware
import asyncio
from contextlib import asynccontextmanager, suppress
from .heartbeat import heartbeat_loop

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    task = asyncio.create_task(heartbeat_loop())

    try:
        yield
    finally:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task
        client.close()
        engine.dispose()

app = FastAPI(
    title="Booking Service",
    description="Microservice for managing room reservations.",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(router)
app.middleware("http")(logging_middleware)

@app.exception_handler(HTTPException)
async def custom_exception_handler(
    request: Request,
    exc: HTTPException
):
    if exc.status_code == 401:
        return JSONResponse(
            status_code=401,
            content={"error": exc.detail},
            headers={"WWW-Authenticate": "Bearer"}
        )

    return await http_exception_handler(request, exc)
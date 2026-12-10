from datetime import datetime, timezone
from uuid import uuid4
from fastapi import Request
from starlette.concurrency import run_in_threadpool
from .publisher import publish_log

SERVICE_NAME = "booking-service"

async def logging_middleware(request: Request, call_next):
    correlation_id = (
        request.headers.get("X-Correlation-ID")
        or str(uuid4())
    )
    request.state.correlation_id = correlation_id

    try:
        response = await call_next(request)
        status_code = response.status_code
    except Exception:
        await run_in_threadpool(publish_log, {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "level": "ERROR",
            "url": str(request.url.path),
            "correlationId": correlation_id,
            "service": SERVICE_NAME,
            "message": f"{request.method} - Internal server error"
        })
        raise

    if status_code >= 500:
        level = "ERROR"
    elif status_code >= 400:
        level = "WARN"
    else:
        level = "INFO"

    await run_in_threadpool(publish_log, {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "level": level,
        "url": str(request.url.path),
        "correlationId": correlation_id,
        "service": SERVICE_NAME,
        "message": f"{request.method} - HTTP {status_code}"
    })

    response.headers["X-Correlation-ID"] = correlation_id
    return response
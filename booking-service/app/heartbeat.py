import os
import asyncio
import logging
import httpx

logger = logging.getLogger(__name__)

HEARTBEAT_URLS = [
    value
    for name, value in os.environ.items()
    if name.startswith("HEARTBEAT_URL_") and value
]
SERVICE_NAME = "booking-service"
HEARTBEAT_INTERVAL = 30

async def send_heartbeat(
    client: httpx.AsyncClient,
    url: str
):
    try:
        response = await client.post(
            f"{url.rstrip('/')}/heartbeats",
            json={
                "imeStoritve": SERVICE_NAME,
                "status": "UP"
            }
        )
        response.raise_for_status()
    except httpx.HTTPError as error:
        logger.warning("Heartbeat request failed: %s", error)

async def heartbeat_loop():
    if not HEARTBEAT_URLS:
        return

    async with httpx.AsyncClient(timeout=90.0) as client:
        while True:
            await asyncio.gather(*[
                send_heartbeat(client, url)
                for url in HEARTBEAT_URLS
            ])

            await asyncio.sleep(HEARTBEAT_INTERVAL)
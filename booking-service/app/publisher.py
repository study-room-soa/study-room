import os
import json
import logging
import pika

logger = logging.getLogger(__name__)

RABBITMQ_HOST = os.environ["RABBITMQ_HOST"]
RABBITMQ_PORT = int(os.environ["RABBITMQ_PORT"])
RABBITMQ_USER = os.environ["RABBITMQ_USER"]
RABBITMQ_PASSWORD = os.environ["RABBITMQ_PASSWORD"]
RABBITMQ_EXCHANGE = os.environ["RABBITMQ_EXCHANGE"]
RABBITMQ_QUEUE = os.environ["RABBITMQ_QUEUE"]

def publish_log(log: dict):
    connection = None

    try:
        credentials = pika.PlainCredentials(
            RABBITMQ_USER,
            RABBITMQ_PASSWORD
        )
        
        connection = pika.BlockingConnection(
            pika.ConnectionParameters(
                host=RABBITMQ_HOST,
                port=RABBITMQ_PORT,
                credentials=credentials
            )
        )

        channel = connection.channel()
        channel.exchange_declare(
            exchange=RABBITMQ_EXCHANGE,
            exchange_type="fanout",
            durable=True
        )

        channel.queue_declare(
            queue=RABBITMQ_QUEUE,
            durable=True
        )

        channel.queue_bind(
            exchange=RABBITMQ_EXCHANGE,
            queue=RABBITMQ_QUEUE
        )

        channel.basic_publish(
            exchange=RABBITMQ_EXCHANGE,
            routing_key="",
            body=json.dumps(log),
            properties=pika.BasicProperties(
                delivery_mode=2,
                content_type="application/json"
            )
        )

    except pika.exceptions.AMQPError as error:
        logger.warning("Failed to publish log: %s", error)

    finally:
        if connection is not None and connection.is_open:
            connection.close()
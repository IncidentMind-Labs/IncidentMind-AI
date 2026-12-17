import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = os.getenv("HINDSIGHT_BANK_ID")


def get_client():
    return Hindsight(
        base_url=os.getenv("HINDSIGHT_API_URL"),
        api_key=os.getenv("HINDSIGHT_API_KEY")
    )


def store_memory(content):
    client = get_client()

    try:
        client.retain(
            bank_id=BANK_ID,
            content=content
        )
        return True

    finally:
        client.close()


def recall_memory(query):
    client = get_client()

    try:
        response = client.recall(
            bank_id=BANK_ID,
            query=query
        )

        memories = []

        for item in response.results:
            text = item.text.split(" | When:")[0].strip()

            if text not in memories:
                memories.append(text)

        return memories

    finally:
        client.close()


def learn_from_incident(
    incident_id, description, root_cause, resolution
):
    content = f"""
    Incident ID: {incident_id}
    Incident: {description}
    Verified Root Cause: {root_cause}
    Successful Resolution: {resolution}
    Status: Resolved and confirmed by engineer.
    """

    return store_memory(content)
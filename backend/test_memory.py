import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

client = Hindsight(
    base_url=os.getenv("HINDSIGHT_API_URL"),
    api_key=os.getenv("HINDSIGHT_API_KEY")
)

bank_id = os.getenv("HINDSIGHT_BANK_ID")

print("Connecting to Hindsight...")

try:
    # Store a sample incident
    client.retain(
        bank_id=bank_id,
        content=(
            "Test incident INC-001: A Spring Boot application "
            "failed to connect to PostgreSQL because of an "
            "incorrect database port. The engineer resolved "
            "the issue by changing the port from 5432 to 5433."
        )
    )

    print("Memory stored successfully!")

    # Retrieve the incident
    result = client.recall(
        bank_id=bank_id,
        query="How was the PostgreSQL connection issue resolved?"
    )

    print("\nRetrieved memories:")

    for memory in result.results:
        print(memory.text)

    if not result.results:
        print("No memories retrieved yet.")

except Exception as e:
    print("Error:", e)

finally:
    client.close()
import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

print("Connecting to Groq...")

try:
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "system",
                "content": "You are an expert IT incident response engineer."
            },
            {
                "role": "user",
                "content": "A Spring Boot application cannot connect to PostgreSQL. Suggest three troubleshooting steps."
            }
        ]
    )

    print("\nGroq connected successfully!")
    print("\nAI Response:")
    print(response.choices[0].message.content)

except Exception as e:
    print("Error:", e)
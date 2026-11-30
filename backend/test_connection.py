from database import engine
from sqlalchemy import text

try:
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT 1")
        )

        print(result.scalar())
        print("Database connected successfully!")

except Exception as error:
    print("Database connection failed")
    print(type(error).__name__)
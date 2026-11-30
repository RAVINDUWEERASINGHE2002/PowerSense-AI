from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from database import engine
from sqlalchemy import text


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {"message": "PowerSense AI Backend"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}


@app.get("/api/version")
def version():
    return {"version": "1.0.0"}


@app.get("/api/project")
def project():
    return {"name": "PowerSense AI"}


class EnergyInput(BaseModel):
    watts: float = Field(gt=0)
    hours: float = Field(ge=0, le=24)


@app.post("/api/calculate")
def calculate_energy(data: EnergyInput):

    energy = (data.watts * data.hours) / 1000

    return {
        "daily_energy": energy,
        "monthly_energy": energy * 30
    }


class ApplianceInput(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    watts: float = Field(gt=0)


@app.post("/api/appliances", status_code=201)
def add_appliance(data: ApplianceInput):

    with engine.begin() as connection:

        query = text(
            "INSERT INTO appliances (name, power_watts) "
            "VALUES (:name, :watts)"
        )

        connection.execute(
            query,
            {
                "name": data.name,
                "watts": data.watts
            }
        )

    return {"message": "Appliance saved successfully"}


@app.get("/api/appliances")
def get_appliances():

    with engine.connect() as connection:

        result = connection.execute(
            text("SELECT * FROM appliances")
        )

        appliances = []

        for row in result.mappings():
            appliances.append(dict(row))

    return appliances
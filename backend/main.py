from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from database import engine
from sqlalchemy import text
from ml_model import predict_energy
from weather import get_temperature
import requests


app = FastAPI(
    title="PowerSense AI API",
    version="1.0.0",
    description="REST API for electricity consumption calculation, appliance management, and temperature-based energy prediction."
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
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


class PredictionInput(BaseModel):
    temperature: float = Field(ge=24, le=35)


@app.post("/api/predict")
def predict(data: PredictionInput):

    result = predict_energy(data.temperature)

    return {
        "temperature": data.temperature,
        "predicted_energy": result,
        "unit": "kWh",
        "algorithm": "Linear Regression"
    }

@app.get("/api/predict/live")
def live_prediction():

    try:
        temperature = get_temperature()

    except (requests.RequestException, KeyError, ValueError):
        raise HTTPException(
            status_code=503,
            detail="Weather API unavailable"
        )

    if not 24 <= temperature <= 35:
        raise HTTPException(
            status_code=422,
            detail="Temperature outside model training range"
        )

    energy = predict_energy(temperature)

    return {
        "location": "Colombo",
        "temperature": temperature,
        "predicted_energy": energy,
        "unit": "kWh",
        "algorithm": "Linear Regression",
        "weather_source": "Open-Meteo"
    }
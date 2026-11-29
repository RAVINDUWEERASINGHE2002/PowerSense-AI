from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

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
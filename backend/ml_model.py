import json
from pathlib import Path

MODEL_PATH = Path(__file__).parent / "model.json"

with open(MODEL_PATH, "r") as file:
    model = json.load(file)

slope = model["slope"]
intercept = model["intercept"]


def predict_energy(temperature):
    prediction = slope * temperature + intercept
    return round(max(0, prediction), 2)


if __name__ == "__main__":
    print("Model loaded successfully")
    print("Slope:", slope)
    print("Intercept:", intercept)
    print("Prediction:", predict_energy(31), "kWh")

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


# Test 01 - Backend health
def test_health():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


# Test 02 - Energy calculation
def test_calculate_energy():
    response = client.post(
        "/api/calculate",
        json={
            "watts": 1000,
            "hours": 2
        }
    )

    assert response.status_code == 200
    assert response.json()["daily_energy"] == 2
    assert response.json()["monthly_energy"] == 60


# Test 03 - Invalid input
def test_invalid_energy_input():
    response = client.post(
        "/api/calculate",
        json={
            "watts": -100,
            "hours": 2
        }
    )

    assert response.status_code == 422


# Test 04 - Machine Learning prediction
def test_ml_prediction():
    response = client.post(
        "/api/predict",
        json={
            "temperature": 30
        }
    )

    assert response.status_code == 200
    assert response.json()["predicted_energy"] >= 0
    assert response.json()["algorithm"] == "Linear Regression"


# Test 05 - Invalid temperature
def test_invalid_temperature():
    response = client.post(
        "/api/predict",
        json={
            "temperature": 100
        }
    )

    assert response.status_code == 422

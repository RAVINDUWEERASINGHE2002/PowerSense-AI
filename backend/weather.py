import requests

def get_temperature():

    url = "https://api.open-meteo.com/v1/forecast"

    params = {
        "latitude": 6.93,
        "longitude": 79.85,
        "current": "temperature_2m"
    }

    response = requests.get(
        url,
        params=params,
        timeout=10
    )

    response.raise_for_status()

    data = response.json()

    return data["current"]["temperature_2m"]


if __name__ == "__main__":
    print("Temperature:", get_temperature())
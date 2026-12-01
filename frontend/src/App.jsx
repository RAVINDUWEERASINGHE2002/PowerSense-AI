
import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.DEV
  ? "http://127.0.0.1:8001"
  : "";

function App() {

  // 01. Energy calculator state variables
  const [name, setName] = useState("");
  const [watts, setWatts] = useState("");
  const [hours, setHours] = useState("");
  const [energy, setEnergy] = useState(0);

  // 02. Database state
  const [appliances, setAppliances] = useState([]);

  // 03. Machine Learning state
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // 04. Calculate energy using FastAPI
  async function calculateEnergy() {

    if (
      watts === "" ||
      hours === "" ||
      Number(watts) <= 0 ||
      Number(hours) < 0 ||
      Number(hours) > 24
    ) {
      alert("Please enter valid watts and hours");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/api/calculate`,
        {
          watts: Number(watts),
          hours: Number(hours)
        }
      );

      setEnergy(response.data.daily_energy);

    } catch (error) {
      console.error(error);
      alert("Unable to calculate energy");
    }
  }

  // 05. Save appliance to MySQL
  async function saveAppliance() {

    if (name.trim() === "" || Number(watts) <= 0) {
      alert("Please enter valid appliance details");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/api/appliances`,
        {
          name: name.trim(),
          watts: Number(watts)
        }
      );

      alert("Appliance saved successfully");

      await loadAppliances();

    } catch (error) {
      console.error(error);
      alert("Failed to save appliance");
    }
  }

  // 06. Load appliances from MySQL
  async function loadAppliances() {

    try {
      const response = await axios.get(
        `${API_URL}/api/appliances`
      );

      setAppliances(response.data);

    } catch (error) {
      console.error(error);
      alert("Failed to load appliances");
    }
  }

  // 07. Get live AI prediction
  async function getPrediction() {

    setLoading(true);
    setPredictionError("");
    setPrediction(null);

    try {
      const response = await axios.get(
        `${API_URL}/api/predict/live`
      );

      setPrediction(response.data);

    } catch (error) {
      console.error(error);

      setPredictionError(
        error.response?.data?.detail ||
        "Unable to get AI prediction"
      );

    } finally {
      setLoading(false);
    }
  }

  // 08. User Interface
  return (
    <div className="dashboard">

      <h1>⚡ PowerSense AI</h1>
      <p>Smart Energy Monitoring System</p>

      {/* Energy Statistics */}

      <div className="stats">

        <div className="card">
          <h3>Daily Consumption</h3>
          <h2>{energy.toFixed(2)} kWh</h2>
        </div>

        <div className="card">
          <h3>Weekly Consumption</h3>
          <h2>{(energy * 7).toFixed(2)} kWh</h2>
        </div>

        <div className="card">
          <h3>Monthly Consumption</h3>
          <h2>{(energy * 30).toFixed(2)} kWh</h2>
        </div>

      </div>

      {/* Energy Calculator */}

      <div className="calculator">

        <h2>Energy Calculator</h2>

        <label htmlFor="name">Appliance Name</label>

        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Electric Heater"
        />

        <label htmlFor="watts">Power (Watts)</label>

        <input
          id="watts"
          type="number"
          min="1"
          value={watts}
          onChange={(e) => setWatts(e.target.value)}
          placeholder="1000"
        />

        <label htmlFor="hours">Daily Usage Hours</label>

        <input
          id="hours"
          type="number"
          min="0"
          max="24"
          step="0.1"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          placeholder="2"
        />

        <button onClick={calculateEnergy}>
          Calculate Energy
        </button>

        <button onClick={saveAppliance}>
          Save Appliance
        </button>

        <button onClick={loadAppliances}>
          Load Appliances
        </button>

      </div>

      {/* Saved Appliances Table */}

      <div className="card">

        <h2>Saved Appliances</h2>

        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Appliance Name</th>
              <th>Power (Watts)</th>
            </tr>
          </thead>

          <tbody>

            {appliances.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.power_watts}</td>
              </tr>
            ))}

            {appliances.length === 0 && (
              <tr>
                <td colSpan="3">
                  No appliances loaded
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* AI Machine Learning Prediction */}

      <div className="card">

        <h2>🧠 AI Energy Prediction</h2>

        <p>
          Predict daily energy consumption using
          live weather data and Machine Learning.
        </p>

        <button
          onClick={getPrediction}
          disabled={loading}
        >
          {loading
            ? "Generating Prediction..."
            : "Get Live AI Prediction"}
        </button>

        {/* Error Message */}

        {predictionError && (
          <p style={{ color: "#f87171" }}>
            {predictionError}
          </p>
        )}

        {/* Prediction Results */}

        {prediction && (

          <div className="prediction-result">

            <h3>
              Location: {prediction.location}
            </h3>

            <p>
              Temperature: {prediction.temperature} °C
            </p>

            <h2>
              {prediction.predicted_energy} kWh
            </h2>

            <p>Predicted Daily Energy Consumption</p>

            <p>
              Algorithm: {prediction.algorithm}
            </p>

            <p>
              Weather Source: {prediction.weather_source}
            </p>

            <p>
              Training Environment: Google Colab
            </p>

            <small>
              Experimental estimate based on
              sample training data.
            </small>

          </div>

        )}

      </div>

      {/* Footer */}

      <footer>
        <p>
          PowerSense AI | React + FastAPI + MySQL + ML
        </p>
      </footer>

    </div>
  );
}

export default App;

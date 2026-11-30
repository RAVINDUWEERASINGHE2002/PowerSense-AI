
import { useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  // State variables
  const [name, setName] = useState("");
  const [watts, setWatts] = useState("");
  const [hours, setHours] = useState("");
  const [energy, setEnergy] = useState(0);
  const [appliances, setAppliances] = useState([]);

  // Calculate energy using backend API
  async function calculateEnergy() {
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

  // Save appliance to MySQL database
  async function saveAppliance() {
    if (name.trim() === "" || Number(watts) <= 0) {
      alert("Please enter valid appliance details");
      return;
    }

    try {
      await axios.post(
        `${API_URL}/api/appliances`,
        {
          name: name,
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

  // Retrieve appliances from MySQL database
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

  return (
    <div className="dashboard">

      <h1>⚡ PowerSense AI</h1>
      <p>Smart Energy Monitoring System</p>

      {/* Energy statistics */}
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

      {/* Energy calculator */}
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

      {/* Database records */}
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

      {/* Future machine learning feature */}
      <div className="card">
        <h3>AI Energy Prediction</h3>
        <p>Machine Learning integration coming soon.</p>
      </div>

    </div>
  );
}

export default App;

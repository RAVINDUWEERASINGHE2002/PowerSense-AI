import { useState } from "react";
import "./App.css";
import axios from "axios";

function App() {
  const [name, setName] = useState("");
  const [watts, setWatts] = useState("");
  const [hours, setHours] = useState("");
  const [energy, setEnergy] = useState(0);

 async function calculateEnergy() {
  try {
    console.log("Sending API request");

    const response = await axios.post(
      "http://127.0.0.1:8000/api/calculate",
      {
        watts: Number(watts),
        hours: Number(hours)
      }
    );

    console.log(response.data);
    setEnergy(response.data.daily_energy);

  } catch (error) {
    console.error(error);
    alert("Unable to calculate energy");
  }
}

  return (
    <div className="dashboard">
      <h1>⚡ PowerSense AI</h1>
      <p>Smart Energy Monitoring System</p>

      <div className="stats">
        <div className="card">
          <h3>Daily Consumption</h3>
          <h2>{energy.toFixed(2)} kWh</h2>
        </div>

        <div className="card">
          <h3>Monthly Consumption</h3>
          <h2>{(energy * 30).toFixed(2)} kWh</h2>
        </div>
      </div>

      <div className="calculator">
        <h2>Energy Calculator</h2>

        <label>Appliance Name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Electric Heater"
        />

        <label>Power (Watts)</label>
        <input
          type="number"
          value={watts}
          onChange={(e) => setWatts(e.target.value)}
        />

        <label>Daily Usage Hours</label>
        <input
          type="number"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
        />

        <button onClick={calculateEnergy}>
          Calculate Energy
        </button>
      </div>

      <div className="card">
        <h3>AI Energy Prediction</h3>
        <p>Machine Learning integration coming soon.</p>
      </div>
    </div>
  );
}

export default App;
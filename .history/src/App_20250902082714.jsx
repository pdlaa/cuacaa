import { useState } from "react";
import { useFetch } from "./hooks/useFetch";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useToggle } from "./hooks/useToggle";
import { useWindowSize } from "./hooks/useWindowSize";
import "./App.css";

// Tambahin import untuk grafik
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function App() {
  const [city, setCity] = useLocalStorage("lastCity", "Jakarta");
  const [input, setInput] = useState("");
  const [isCelsius, toggleUnit] = useToggle(true);
  const [width] = useWindowSize();

  // Geocoding
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
  const { data: geoData } = useFetch(geoUrl);

  const lat = geoData?.results?.[0]?.latitude;
  const lon = geoData?.results?.[0]?.longitude;

  // Weather
  const weatherUrl =
    lat && lon
      ? `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,precipitation&temperature_unit=${
          isCelsius ? "celsius" : "fahrenheit"
        }&timezone=auto`
      : null;

  const { data: weatherData, loading } = useFetch(weatherUrl);

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setCity(input);
      setInput("");
    }
  };

  // Bikin data grafik suhu per jam
  let hourlyData = [];
  if (weatherData?.hourly) {
    hourlyData = weatherData.hourly.time.map((t, i) => ({
      time: new Date(t).getHours() + ":00",
      temperature: weatherData.hourly.temperature_2m[i],
    })).slice(0, 24); // hanya 24 jam ke depan
  }

  return (
    <div className="app">
      <h1>🌦 Weather App</h1>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Cari kota..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <button onClick={toggleUnit}>
        Switch to {isCelsius ? "°F" : "°C"}
      </button>

      {loading && <p>Loading...</p>}

      {weatherData?.current_weather && (
        <div className={`card ${width < 600 ? "mobile" : "desktop"}`}>
          <h2>{city}</h2>
          <p>
            🌡 {weatherData.current_weather.temperature}°
            {isCelsius ? "C" : "F"}
          </p>
          <p>💨 {weatherData.current_weather.windspeed} km/h</p>
        </div>
      )}

      {/* Grafik suhu */}
      {hourlyData.length > 0 && (
        <div className="chart-container">
          <h3>Perkiraan Suhu 24 Jam</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
              <XAxis dataKey="time" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#ffcc00"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

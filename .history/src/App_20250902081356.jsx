import { useState } from "react";
import { useFetch } from "./hooks/useFetch";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useToggle } from "./hooks/useToggle";
import { useWindowSize } from "./hooks/useWindowSize";
import "./App.css";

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
  const weatherUrl = lat && lon
    ? `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,precipitation&temperature_unit=${isCelsius ? "celsius" : "fahrenheit"}&timezone=auto`
    : null;

  const { data: weatherData, loading } = useFetch(weatherUrl);

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) {
      setCity(input);
      setInput("");
    }
  };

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
          <p>🌡 {weatherData.current_weather.temperature}°{isCelsius ? "C" : "F"}</p>
          <p>💨 {weatherData.current_weather.windspeed} km/h</p>
        </div>
      )}
    </div>
  );
}

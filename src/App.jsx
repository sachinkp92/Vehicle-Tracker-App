import React, { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// 🚗 Custom car icon (you can replace this image with your own car.png in public folder)
const carIcon = new L.Icon({
  iconUrl: "/car-icon.png", // put your car icon in public/car-icon.png
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions && positions.length > 0) {
      const latlngs = positions.map((p) => [p.latitude, p.longitude]);
      map.fitBounds(latlngs, { padding: [50, 50] });
    }
  }, [positions, map]);
  return null;
}

export default function App() {
  const [route, setRoute] = useState([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPos, setCurrentPos] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState(1);

  const animationRef = useRef(null);

  useEffect(() => {
    fetch("/dummy-route.json")
      .then((res) => res.json())
      .then((data) => {
        setRoute(data);
        if (data.length > 0)
          setCurrentPos([data[0].latitude, data[0].longitude]);
      });
  }, []);

  useEffect(() => {
    if (!isPlaying || route.length === 0) return;

    const move = () => {
      setIndex((prev) => {
        const next = prev + 1;
        if (next >= route.length) {
          setIsPlaying(false);
          return prev;
        }
        setCurrentPos([route[next].latitude, route[next].longitude]);
        setElapsed((t) => t + 1);
        return next;
      });
    };

    animationRef.current = setInterval(move, 1000 / speed);

    return () => clearInterval(animationRef.current);
  }, [isPlaying, route, speed]);

  const handlePlayPause = () => setIsPlaying((p) => !p);
  const handleReset = () => {
    setIsPlaying(false);
    setIndex(0);
    setElapsed(0);
    if (route.length > 0)
      setCurrentPos([route[0].latitude, route[0].longitude]);
  };

  const mapCenter =
    route.length > 0
      ? [route[0].latitude, route[0].longitude]
      : [17.385044, 78.486671];
  const drawn = route.slice(0, index + 1).map((p) => [p.latitude, p.longitude]);

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          background: "#333",
          color: "#fff",
          padding: "10px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h2 style={{ margin: 0 }}>🚗 Vehicle Movement Simulation</h2>
        <div>
          <button
            onClick={handlePlayPause}
            style={{ marginRight: "10px", padding: "6px 12px" }}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            onClick={handleReset}
            style={{ marginRight: "10px", padding: "6px 12px" }}
          >
            Reset
          </button>
          <label>
            Speed:
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              style={{ marginLeft: "6px" }}
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
          </label>
        </div>
      </header>

      <div style={{ flex: 1, display: "flex" }}>
        <div style={{ flex: 1 }}>
          <MapContainer
            center={mapCenter}
            zoom={16}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {currentPos && <Marker position={currentPos} icon={carIcon} />}
            {drawn.length > 0 && <Polyline positions={drawn} color="blue" />}
            <FitBounds positions={route} />
          </MapContainer>
        </div>

        <div
          style={{
            width: "250px",
            padding: "10px",
            background: "#bdbdbdff",
            borderLeft: "1px solid #ccc",
          }}
          className="vehicle-info"
        >
          <h3>Vehicle Info</h3>
          <p>
            <strong>Current Position:</strong>
            <br />
            {currentPos
              ? `${currentPos[0].toFixed(6)}, ${currentPos[1].toFixed(6)}`
              : "-"}
          </p>
          <p>
            <strong>Elapsed Time:</strong> {elapsed}s
          </p>
          <h4>Route Points</h4>
          <div style={{ maxHeight: "250px", overflowY: "auto" }}>
            <ul>
              {route.map((p, i) => (
                <li key={i} style={{ fontSize: "12px" }}>
                  {p.latitude.toFixed(6)}, {p.longitude.toFixed(6)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

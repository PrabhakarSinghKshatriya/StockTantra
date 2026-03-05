import React, { useState } from "react";
import axios from "axios";
import Select from "react-select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const options = [
  { value: "AAPL", label: "Apple (AAPL)" },
  { value: "TSLA", label: "Tesla (TSLA)" },
  { value: "MSFT", label: "Microsoft (MSFT)" },
  { value: "GOOG", label: "Google (GOOG)" }
];

export default function App() {
  const [symbol, setSymbol] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchPrediction = async () => {
    if (!symbol) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/predict/${symbol.value}`
      );
      setData(res.data);
    } catch (err) {
      alert("Backend not running!");
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "Arial, sans-serif",
        background: "#0f172a",
        minHeight: "100vh",
        color: "#93c5fd"
      }}
    >
      <h1 style={{ textAlign: "center" }}>📊 StockTantra</h1>

      {/* Stock Selector */}
      <div style={{ maxWidth: "400px", margin: "20px auto" }}>
        <Select options={options} onChange={setSymbol} />
        <button
          onClick={fetchPrediction}
          style={{
            marginTop: "15px",
            padding: "10px",
            width: "100%",
            background: "#38bdf8",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          Predict
        </button>
      </div>

      {loading && (
        <p style={{ textAlign: "center" }}>🔄 Analyzing Market Data...</p>
      )}

      {data && (
        <div style={{ marginTop: "30px" }}>
          {/* Prices */}
          <h2 style={{ textAlign: "center" }}>
            Current Price: ${data.current_price.toFixed(2)}
          </h2>
          <h2 style={{ textAlign: "center" }}>
            Predicted Price (Next Day): ${data.predicted_price.toFixed(2)}
          </h2>

          {/* Axis Explanation */}
          <p
            style={{
              textAlign: "center",
              fontSize: "14px",
              color: "#c7d2fe"
            }}
          >
            <b>X-Axis:</b> Time (Last 60 Trading Days) <br />
            <b>Y-Axis:</b> Stock Closing Price ($)
          </p>

          {/* Graph */}
          <div style={{ width: "100%", height: 400, marginTop: "20px" }}>
            <ResponsiveContainer>
              <LineChart
                data={data.historical.map((price, index) => ({
                  day: index + 1,
                  close: price
                }))}
              >
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="close"
                  stroke="#38bdf8"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Graph Meaning */}
          <p
            style={{
              marginTop: "15px",
              textAlign: "center",
              fontSize: "13px",
              color: "#94a3b8"
            }}
          >
            This graph shows how the stock price moved over the last 60 trading
            days. The predicted price represents the expected closing price for
            the next trading day.
          </p>
        </div>
      )}
    </div>
  );
}
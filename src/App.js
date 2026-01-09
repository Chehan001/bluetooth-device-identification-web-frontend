import React, { useState } from "react";
import { Bluetooth, Radio, Download, Wifi } from "lucide-react";
import { downloadCSV } from "./utils";
import "./App.css";

const API = "http://127.0.0.1:8000";

function App() {
  const [bleDevices, setBleDevices] = useState([]);
  const [classicDevices, setClassicDevices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("ble");

  const scanBLE = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/scan/ble?scan_time=10`);
      const data = await res.json();
      setBleDevices(data.devices || []);
    } catch {
      setError("BLE scan failed. Check backend & Bluetooth.");
    } finally {
      setLoading(false);
    }
  };

  const scanClassic = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/scan/classic`);
      const data = await res.json();
      setClassicDevices(data.devices || []);
    } catch {
      setError("Classic Bluetooth scan failed. Run backend as Admin.");
    } finally {
      setLoading(false);
    }
  };

  const getRSSIClass = (rssi) => {
    if (rssi > -60) return "signal-strong";
    if (rssi > -80) return "signal-medium";
    return "signal-weak";
  };

  return (
    <div className="app-container">
      <div className="content-wrapper">
        {/* Header */}
        <header className="app-header">
          <div className="header-icon">
            <Bluetooth className="icon-large" />
          </div>
          <h1 className="app-title">Bluetooth Scanner</h1>
          <p className="app-subtitle">Discover and analyze nearby Bluetooth devices</p>
        </header>

        {/* Scan Controls */}
        <div className="scan-controls">
          <div className="button-group">
            <button
              onClick={scanBLE}
              disabled={loading}
              className="btn btn-ble"
            >
              <Radio className="btn-icon" />
              Scan BLE Devices
            </button>

            <button
              onClick={scanClassic}
              disabled={loading}
              className="btn btn-classic"
            >
              <Wifi className="btn-icon" />
              Scan Classic Bluetooth
            </button>
          </div>

          {loading && (
            <div className="status-message loading">
              <div className="spinner"></div>
              <span>Scanning for devices...</span>
            </div>
          )}

          {error && (
            <div className="status-message error">
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* Tabs */}
        {(bleDevices.length > 0 || classicDevices.length > 0) && (
          <div className="results-container">
            <div className="tabs">
              <button
                onClick={() => setActiveTab("ble")}
                className={`tab ${activeTab === "ble" ? "active" : ""}`}
              >
                BLE Devices ({bleDevices.length})
              </button>
              <button
                onClick={() => setActiveTab("classic")}
                className={`tab ${activeTab === "classic" ? "active" : ""}`}
              >
                Classic Bluetooth ({classicDevices.length})
              </button>
            </div>

            <div className="tab-content">
              {activeTab === "ble" && bleDevices.length > 0 && (
                <div>
                  <div className="content-header">
                    <h2>BLE Devices</h2>
                    <button
                      onClick={() => downloadCSV(bleDevices, "ble_devices.csv")}
                      className="btn-download"
                    >
                      <Download className="btn-icon-small" />
                      Download CSV
                    </button>
                  </div>

                  <div className="table-wrapper">
                    <table className="device-table">
                      <thead>
                        <tr>
                          <th>Device Name</th>
                          <th>Address</th>
                          <th>Signal (RSSI)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bleDevices.map((d, i) => (
                          <tr key={i}>
                            <td className="device-name">
                              {d.name || "Unknown Device"}
                            </td>
                            <td className="device-address">{d.address}</td>
                            <td>
                              <span className={`signal-badge ${getRSSIClass(d.rssi)}`}>
                                {d.rssi} dBm
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "classic" && classicDevices.length > 0 && (
                <div>
                  <div className="content-header">
                    <h2>Classic Bluetooth Devices</h2>
                    <button
                      onClick={() => downloadCSV(classicDevices, "classic_bt_devices.csv")}
                      className="btn-download"
                    >
                      <Download className="btn-icon-small" />
                      Download CSV
                    </button>
                  </div>

                  <div className="table-wrapper">
                    <table className="device-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Device Name</th>
                          <th>MAC Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classicDevices.map((d) => (
                          <tr key={d.id}>
                            <td>
                              <span className="device-id">#{d.id}</span>
                            </td>
                            <td className="device-name">
                              {d.name || "Unknown Device"}
                            </td>
                            <td className="device-address">{d.mac}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "ble" && bleDevices.length === 0 && (
                <div className="empty-state">
                  No BLE devices found. Click "Scan BLE Devices" to start scanning.
                </div>
              )}

              {activeTab === "classic" && classicDevices.length === 0 && (
                <div className="empty-state">
                  No Classic Bluetooth devices found. Click "Scan Classic Bluetooth" to start scanning.
                </div>
              )}
            </div>
          </div>
        )}

        {bleDevices.length === 0 && classicDevices.length === 0 && !loading && (
          <div className="welcome-card">
            <div className="welcome-icon">
              <Bluetooth className="icon-large" />
            </div>
            <h3>Ready to Scan</h3>
            <p>Click one of the buttons above to discover nearby Bluetooth devices</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
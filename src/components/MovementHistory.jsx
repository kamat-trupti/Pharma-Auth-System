import React, { useState } from "react";
import { useContract } from "../context/ContractContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { toast } from "react-toastify";

const MovementHistory = () => {
  const { contract } = useContract();
  const [batchId, setBatchId] = useState("");
  const [history, setHistory] = useState([]);
  const [newLocation, setNewLocation] = useState("");

  const fetchHistory = async () => {
    if (!contract) return toast.error("⚠️ Contract not loaded");

    try {
      const logs = await contract.getMovementHistory(batchId);

      if (!logs || logs.length === 0) {
        toast.info("ℹ️ No movement history found");
        setHistory([]);
        return;
      }

      const formatted = logs.map((log) => ({
        location: log[1],
        timestamp: new Date(Number(log[2]) * 1000).toLocaleString(),
      }));

      setHistory(formatted);
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to fetch movement history");
    }
  };

  const logNewMovement = async () => {
    if (!contract) return toast.error("⚠️ Contract not loaded");
    if (!batchId || !newLocation)
      return toast.error("❌ Please provide both Batch ID and location");

    try {
      const confirm = window.confirm(`Log movement to "${newLocation}" for Batch ID: ${batchId}?`);
      if (!confirm) return;

      const tx = await contract.logMovement(batchId, newLocation);
      await tx.wait();

      toast.success("✅ Movement logged successfully!");
      setNewLocation("");
      fetchHistory(); // Refresh after logging
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to log movement");
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-purple-100 to-pink-200">
      <h2 className="text-3xl font-bold mb-6 text-center text-purple-800">
        📦 Track Movement History
      </h2>

      {/* 🔍 Search Medicine History */}
      <div className="max-w-lg mx-auto mb-6 flex gap-4">
        <Input
          type="text"
          placeholder="Enter Batch ID"
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
        />
        <Button onClick={fetchHistory}>🔍 Search</Button>
      </div>

      {/* 📝 Log Movement */}
      <div className="bg-white dark:bg-gray-800 p-6 mt-6 rounded-lg shadow-lg max-w-xl mx-auto">
        <h3 className="text-xl font-bold mb-4 text-purple-700">📍 Log New Movement</h3>
        <Input
          type="text"
          placeholder="Enter Location (e.g., Distributor XYZ)"
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
          className="mb-4"
        />
        <Button onClick={logNewMovement} className="bg-purple-600 hover:bg-purple-700">
          ➕ Log Movement
        </Button>
      </div>

      {/* 📜 Movement History Table */}
      {history.length > 0 && (
        <Card className="mt-10 max-w-2xl mx-auto bg-white/80 backdrop-blur-sm border border-purple-200">
          <CardHeader>
            <CardTitle className="text-purple-700">Movement Logs</CardTitle>
            <CardDescription>
              Showing movement history for Batch ID: <strong>{batchId}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-gray-800">
              {history.map((log, idx) => (
                <li key={idx} className="border-b pb-2 border-gray-300 text-sm">
                  <strong>Location:</strong> {log.location} <br />
                  <strong>Timestamp:</strong> {log.timestamp}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MovementHistory;

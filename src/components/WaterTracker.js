"use client";

import { useState } from "react";

export default function WaterTracker({ onLogSuccess }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogWater = async (e) => {
    e.preventDefault();
    if (!amount) return;

    setLoading(true);

    try {
      const res = await fetch("/api/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountMl: Number(amount) }),
      });

      if (res.ok) {
        setAmount("");
        if (onLogSuccess) onLogSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const quickAdd = (amountMl) => {
    setAmount(amountMl.toString());
  };

  return (
    <div className="action-card glass">
      <h3>💧 Water Intake</h3>
      <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>Track your daily hydration.</p>

      <form onSubmit={handleLogWater} className="action-form">
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button type="button" className="btn-secondary" style={{ flex: 1, padding: "8px" }} onClick={() => quickAdd(250)}>+250ml</button>
          <button type="button" className="btn-secondary" style={{ flex: 1, padding: "8px" }} onClick={() => quickAdd(500)}>+500ml</button>
        </div>
        
        <div style={{ display: "flex", gap: "1rem" }}>
          <input 
            type="number" 
            placeholder="Amount in ml" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input-field"
            required 
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "..." : "Log"}
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";

export default function ActivityTracker({ onLogSuccess }) {
  const [type, setType] = useState("Exercise");
  const [duration, setDuration] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogActivity = async (e) => {
    e.preventDefault();
    if (!duration) return;

    setLoading(true);

    try {
      const res = await fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityType: type, durationMinutes: Number(duration) }),
      });

      if (res.ok) {
        setDuration("");
        setType("Exercise");
        if (onLogSuccess) onLogSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="action-card glass">
      <h3>🏃 Activity Log</h3>
      <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>Track workouts, work, or movies.</p>

      <form onSubmit={handleLogActivity} className="action-form">
        <select 
          value={type} 
          onChange={(e) => setType(e.target.value)}
          className="input-field"
        >
          <option value="Exercise">Exercise</option>
          <option value="Work">Work</option>
          <option value="Movie/TV">Movie/TV</option>
          <option value="Reading">Reading</option>
          <option value="Other">Other</option>
        </select>
        
        <div style={{ display: "flex", gap: "1rem" }}>
          <input 
            type="number" 
            placeholder="Duration (mins)" 
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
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

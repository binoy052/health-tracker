"use client";

export default function DashboardStats({ summary }) {
  if (!summary) return null;

  return (
    <div className="dashboard-grid">
      <div className="stat-card glass" style={{ borderTop: "4px solid var(--primary)" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>Calories Consumed</h3>
        <div className="stat-value" style={{ background: "linear-gradient(to right, #FF3366, #FF6B6B)", WebkitBackgroundClip: "text" }}>
          {summary.totalCaloriesConsumed} <span style={{ fontSize: "1rem" }}>kcal</span>
        </div>
      </div>
      
      <div className="stat-card glass" style={{ borderTop: "4px solid var(--secondary)" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>Calories Burned</h3>
        <div className="stat-value" style={{ background: "linear-gradient(to right, #20E3B2, #00C9A7)", WebkitBackgroundClip: "text" }}>
          {summary.totalCaloriesBurned} <span style={{ fontSize: "1rem" }}>kcal</span>
        </div>
      </div>

      <div className="stat-card glass" style={{ borderTop: "4px solid #4D96FF" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>Water Intake</h3>
        <div className="stat-value" style={{ background: "linear-gradient(to right, #4D96FF, #6BCBFF)", WebkitBackgroundClip: "text" }}>
          {summary.totalWaterMl} <span style={{ fontSize: "1rem" }}>ml</span>
        </div>
      </div>
    </div>
  );
}

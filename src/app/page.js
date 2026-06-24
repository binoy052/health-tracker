"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import DashboardStats from "@/components/DashboardStats";
import FoodUpload from "@/components/FoodUpload";
import WaterTracker from "@/components/WaterTracker";
import ActivityTracker from "@/components/ActivityTracker";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchDashboardData();
    }
  }, [status, router, fetchDashboardData]);

  if (status === "loading" || loading) {
    return <div style={{ textAlign: "center", marginTop: "4rem" }}><h2>Loading your health data...</h2></div>;
  }

  if (!session) {
    return null; // Will redirect
  }

  return (
    <div>
      <h2 style={{ marginTop: "2rem", fontSize: "2rem" }}>Today's Overview</h2>
      
      {dashboardData && <DashboardStats summary={dashboardData.summary} />}

      <div className="dashboard-grid" style={{ alignItems: "start" }}>
        <FoodUpload onUploadSuccess={fetchDashboardData} />
        <WaterTracker onLogSuccess={fetchDashboardData} />
        <ActivityTracker onLogSuccess={fetchDashboardData} />
      </div>

      {dashboardData?.recentFood?.length > 0 && (
        <div className="action-card glass" style={{ marginTop: "2rem" }}>
          <h3>Recent Meals</h3>
          <ul style={{ listStyle: "none", marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {dashboardData.recentFood.map(food => (
              <li key={food._id} style={{ display: "flex", justifyContent: "space-between", padding: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                <span>{food.foodName}</span>
                <span style={{ color: "var(--primary)", fontWeight: "bold" }}>{food.calories} kcal</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

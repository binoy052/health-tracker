"use client";

import { useState } from "react";

export default function FoodUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch("/api/food/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setResult(data.log);
        if (onUploadSuccess) onUploadSuccess();
      } else {
        setError(data.message || "Failed to analyze image");
      }
    } catch (err) {
      setError("An error occurred during upload");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="action-card glass">
      <h3>📸 AI Food Scanner</h3>
      <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>Upload a photo of your meal to track calories.</p>
      
      {error && <p className="error-msg">{error}</p>}

      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          style={{ display: "none" }} 
          id="food-upload" 
        />
        <label htmlFor="food-upload" className="btn-secondary" style={{ textAlign: "center" }}>
          Choose Photo
        </label>

        {preview && (
          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <img src={preview} alt="Preview" style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "8px" }} />
          </div>
        )}

        {file && !result && (
          <button onClick={handleUpload} className="btn-primary" disabled={loading}>
            {loading ? "Analyzing with AI..." : "Scan Food"}
          </button>
        )}

        {result && (
          <div style={{ marginTop: "1rem", padding: "1rem", background: "rgba(32, 227, 178, 0.1)", borderRadius: "8px", border: "1px solid var(--secondary)" }}>
            <h4 style={{ color: "var(--secondary)" }}>Analysis Complete!</h4>
            <p><strong>Food:</strong> {result.foodName}</p>
            <p><strong>Calories:</strong> {result.calories} kcal</p>
          </div>
        )}
      </div>
    </div>
  );
}

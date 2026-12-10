import { useState } from "react";
import "./App.css";

const FEATURE_NAMES = [
  "radius_mean", "texture_mean", "perimeter_mean", "area_mean", "smoothness_mean",
  "compactness_mean", "concavity_mean", "concave points_mean", "symmetry_mean", "fractal_dimension_mean",
  "radius_se", "texture_se", "perimeter_se", "area_se", "smoothness_se",
  "compactness_se", "concavity_se", "concave points_se", "symmetry_se", "fractal_dimension_se",
  "radius_worst", "texture_worst", "perimeter_worst", "area_worst", "smoothness_worst",
  "compactness_worst", "concavity_worst", "concave points_worst", "symmetry_worst", "fractal_dimension_worst"
];

// Real sample rows from the Breast Cancer Wisconsin dataset for instant testing
const SAMPLE_MALIGNANT = [
  17.99, 10.38, 122.8, 1001.0, 0.1184, 0.2776, 0.3001, 0.1471, 0.2419, 0.07871,
  1.095, 0.9053, 8.589, 153.4, 0.006399, 0.04904, 0.05373, 0.01587, 0.03003, 0.006193,
  25.38, 17.33, 184.6, 2019.0, 0.1622, 0.6656, 0.7119, 0.2654, 0.4601, 0.1189
];

const SAMPLE_BENIGN = [
  13.54, 14.36, 87.46, 566.3, 0.09779, 0.08129, 0.06664, 0.04781, 0.1885, 0.05766,
  0.2699, 0.7886, 2.058, 23.56, 0.008462, 0.0146, 0.02387, 0.01315, 0.0198, 0.0023,
  15.11, 19.26, 99.7, 711.2, 0.144, 0.1773, 0.239, 0.1288, 0.2977, 0.07259
];

const SECTIONS = [
  { title: "1. Mean Measurements", start: 0, end: 10 },
  { title: "2. Standard Error (SE)", start: 10, end: 20 },
  { title: "3. Worst (Largest) Measurements", start: 20, end: 30 }
];

function App() {
  const [values, setValues] = useState(Array(30).fill(""));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (index, val) => {
    const updated = [...values];
    updated[index] = val;
    setValues(updated);
  };

  const fillSample = (sampleArray) => {
    setValues(sampleArray.map(String));
    setResult(null);
    setError("");
  };

  const handleClear = () => {
    setValues(Array(30).fill(""));
    setResult(null);
    setError("");
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (values.some((v) => v.trim() === "" || isNaN(Number(v)))) {
      setError("Please fill in all 30 numeric fields before predicting.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features: values.map(Number) })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Prediction failed");
      setResult(data.prediction);
    } catch (err) {
      setError(err.message || "Could not connect to Flask backend on port 5000.");
    } finally {
      setLoading(false);
    }

  };

  const formatLabel = (name) =>
    name.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <div className="page-wrapper">
      <div className="container">
        <header className="header">
          <h1>Breast Cancer Diagnostic Predictor</h1>
          <p>Enter the 30 cell nuclei measurements or load a sample patient profile to run ML analysis.</p>

          <div className="toolbar">
            <button type="button" className="btn-secondary" onClick={() => fillSample(SAMPLE_BENIGN)}>
              Load Benign Sample
            </button>
            <button type="button" className="btn-secondary" onClick={() => fillSample(SAMPLE_MALIGNANT)}>
              Load Malignant Sample
            </button>
            <button type="button" className="btn-ghost" onClick={handleClear}>
              Clear All
            </button>
          </div>
        </header>

        {error && <div className="alert error-box">{error}</div>}

        {result && (
          <div className={`alert result-box ${result === "Malignant" ? "malignant" : "benign"}`}>
            <span className="badge">{result === "Malignant" ? "Cancer Positive (1)" : "Cancer Negative (0)"}</span>
            <h2>Prediction: {result}</h2>
            <p>
              {result === "Malignant"
                ? "The model classifies these cell measurements as Malignant."
                : "The model classifies these cell measurements as Benign."}
            </p>
          </div>
        )}

        <form onSubmit={handlePredict}>
          {SECTIONS.map((sec) => (
            <section key={sec.title} className="card">
              <h3>{sec.title}</h3>
              <div className="grid">
                {FEATURE_NAMES.slice(sec.start, sec.end).map((name, idx) => {
                  const realIndex = sec.start + idx;
                  return (
                    <div key={name} className="input-group">
                      <label htmlFor={name}>{formatLabel(name)}</label>
                      <input
                        id={name}
                        type="number"
                        step="any"
                        placeholder="0.00"
                        value={values[realIndex]}
                        onChange={(e) => handleChange(realIndex, e.target.value)}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="submit-bar">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Analyzing..." : "Run Prediction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;

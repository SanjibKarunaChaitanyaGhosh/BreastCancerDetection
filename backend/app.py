import os
import pickle
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enables requests from your React frontend (e.g., localhost:5173)

# Automatically locate the 'backend' folder where app.py lives
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load the trained model and fitted scaler
model = pickle.load(open(os.path.join(BASE_DIR, "model.pkl"), "rb"))
scaler = pickle.load(open(os.path.join(BASE_DIR, "scaler.pkl"), "rb"))


@app.route("/", methods=["GET"])
def home():
    return jsonify({"status": "Breast Cancer Prediction API is running"})


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        features = data.get("features")

        # Validate that 30 numeric features were provided
        if not features or len(features) != 30:
            return jsonify({"error": f"Expected 30 features, got {len(features) if features else 0}"}), 400

        # Reshape into 2D array (1 row, 30 columns) and scale
        input_array = np.asarray(features, dtype=float).reshape(1, -1)
        scaled_input = scaler.transform(input_array)

        # Make prediction
        prediction = model.predict(scaled_input)[0]
        result = "Malignant" if str(prediction) == "1" else "Benign"

        return jsonify({
            "prediction": result,
            "code": int(prediction)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)

import os
import sys

# Ensure local imports work cleanly
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))

from flask import Flask, request, jsonify
from flask_cors import CORS
from foodsnap.ml.inference.detector import FoodDetector

app = Flask(__name__)
CORS(app, origins="*")

# Initialize YOLO FoodDetector once at startup
detector = FoodDetector()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "service": "FoodSnap ML Inference Service",
        "status": "online",
        "model_loaded": detector.model is not None,
        "model_name": detector.model_name
    })

@app.route('/detect', methods=['POST'])
def detect():
    if 'image' not in request.files and 'file' not in request.files:
        return jsonify({
            "is_food": False,
            "error": "No image file provided",
            "message": "Please attach an image file using key 'image' or 'file'."
        }), 400

    file = request.files.get('image') or request.files.get('file')
    if not file or file.filename == '':
        return jsonify({
            "is_food": False,
            "error": "Empty file",
            "message": "Selected image is empty."
        }), 400

    try:
        image_bytes = file.read()
        conf_str = request.form.get('confidence', '0.42')
        try:
            conf = float(conf_str)
        except ValueError:
            conf = 0.35

        result = detector.detect(image_bytes, conf_threshold=conf)
        return jsonify(result)
    except Exception as e:
        print(f"[ML Service Error] {e}")
        return jsonify({
            "is_food": False,
            "error": str(e),
            "message": "Error processing image during ML inference."
        }), 500

if __name__ == '__main__':
    port = int(os.environ.get('ML_PORT', 5001))
    print(f"Starting FoodSnap ML Service on http://127.0.0.1:{port}...")
    app.run(host='0.0.0.0', port=port, debug=False)

# ==========================================================================
# FILE 1: app.py
# ==========================================================================

import json
import time
from pathlib import Path
import numpy as np
from PIL import Image
from flask import Flask, request, jsonify, render_template
from werkzeug.utils import secure_filename

# --- Configuration Constants ---
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "image_classifier.keras"
CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

IMG_SIZE = (224, 224)
MAX_UPLOAD_MB = 10
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg"}

# --- TensorFlow Deferred Engine Initialization ---
# Lazy initialization technique prevents multi-threaded WSGI context initialization locks
_MODEL_INSTANCE = None

def get_model():
    global _MODEL_INSTANCE
    if _MODEL_INSTANCE is None:
        import tensorflow as tf
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Critical System Fault: Model artifact missing at {MODEL_PATH}")
        _MODEL_INSTANCE = tf.keras.models.load_model(str(MODEL_PATH))
    return _MODEL_INSTANCE

# --- Core Utility Functions ---

def load_class_names() -> list:
    """Reads the JSON mapping matrix for discrete classification targets."""
    if not CLASS_NAMES_PATH.exists():
        raise FileNotFoundError(f"Critical Configuration Error: Class names registry absent at {CLASS_NAMES_PATH}")
    with open(CLASS_NAMES_PATH, "r") as f:
        data = json.load(f)
    if isinstance(data, dict) and "class_names" in data:
        return data["class_names"]
    if isinstance(data, list):
        return data
    raise ValueError("Invalid Format Execution Context: Configuration syntax error in class index manifest.")

def allowed_file(filename: str) -> bool:
    """Validates structural file name properties against strict extension limitations."""
    if not filename or "." not in filename:
        return False
    suffix = Path(filename).suffix.lower()
    return suffix in ALLOWED_EXTENSIONS

def get_confidence_badge(percentage: float) -> str:
    """Evaluates the structural threshold criteria for system confidence indicators."""
    if percentage >= 85.0:
        return "HIGH"
    if percentage >= 50.0:
        return "MEDIUM"
    return "LOW"

def preprocess_image(image_file) -> np.ndarray:
    """Transforms raw incoming multi-part image binaries into scaled MobileNetV2 input tensors."""
    from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
    
    img = Image.open(image_file)
    if img.mode != "RGB":
        img = img.convert("RGB")
        
    img = img.resize(IMG_SIZE, Image.Resampling.BILINEAR)
    img_array = np.array(img, dtype=np.float32)
    expanded_tensor = np.expand_dims(img_array, axis=0)
    return preprocess_input(expanded_tensor)

def create_error_response(error_code: str, message: str, status_code: int):
    """Factory builder for standard JSON error schema returns."""
    response = jsonify({
        "status": "error",
        "error_code": error_code,
        "message": message
    })
    return response, status_code

# --- System Startup Registry ---
try:
    CLASS_REGISTRY = load_class_names()
except Exception as init_err:
    import sys
    sys.exit(f"Runtime Fatal Process Loop Termination: {str(init_err)}")

# --- Flask Server Architecture Application Blueprint ---
app = Flask(__name__, static_folder="static", template_folder="templates")
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_MB * 1024 * 1024

@app.errorhandler(413)
def payload_too_large(error):
    return create_error_response(
        "FILE_TOO_LARGE", 
        f"Payload boundary violation. File spatial density exceeds {MAX_UPLOAD_MB} MB limit.", 
        413
    )

@app.route("/", methods=["GET"])
def index():
    """Serves the locked single-page production GUI environment."""
    return render_template("index.html")

@app.route("/health", methods=["GET"])
def health():
    """System heartbeat verification probe path."""
    return jsonify({
        "status": "online",
        "model_loaded": _MODEL_INSTANCE is not None,
        "classes_loaded": len(CLASS_REGISTRY) > 0
    }), 200

@app.route("/api/v1/predict", methods=["POST"])
def predict():
    """Core asynchronous model execution and analytics translation endpoint."""
    if "image" not in request.files:
        return create_error_response("NO_FILE", "Inference request validation exception: Multipart object payload empty.", 400)
        
    file = request.files["image"]
    if file.filename == "":
        return create_error_response("NO_FILE", "Target target parsing error: Empty tracking signature string context detected.", 400)
        
    if not allowed_file(file.filename):
        return create_error_response(
            "INVALID_IMAGE_TYPE", 
            "Unsupported configuration. Target asset must be a valid JPEG or PNG file.", 
            400
        )

    try:
        start_time = time.perf_counter()
        
        # In-memory execution: prevents cross-thread IO bottlenecks
        processed_tensor = preprocess_image(file.stream)
        
        model = get_model()
        prediction_probabilities = model.predict(processed_tensor, verbose=0)[0]
        
        duration_ms = int((time.perf_counter() - start_time) * 1000)
        
        winning_index = int(np.argmax(prediction_probabilities))
        winning_class = CLASS_REGISTRY[winning_index]
        winning_confidence = float(prediction_probabilities[winning_index]) * 100.0
        
        # Map localized raw float configurations into granular analytics distributions
        distribution_map = {
            CLASS_REGISTRY[i]: round(float(prob) * 100.0, 2)
            for i, prob in enumerate(prediction_probabilities)
        }

        return jsonify({
            "status": "success",
            "metadata": {
                "inference_duration_ms": max(1, duration_ms),
                "model_architecture": "MobileNetV2-Transfer-Learning",
                "input_shape": [IMG_SIZE[0], IMG_SIZE[1], 3]
            },
            "prediction": {
                "class": winning_class,
                "confidence_percentage": round(winning_confidence, 2),
                "evaluation_badge": get_confidence_badge(winning_confidence)
            },
            "distribution": distribution_map
        }), 200

    except Exception as exc:
     import traceback
     traceback.print_exc()

     return create_error_response(
    "INFERENCE_ENGINE_FAULT",
    "Internal inference engine failure. Please try again with a valid image.",
    500
)

if __name__ == "__main__":
    # Local loop deployment execution blueprint configurations
    app.run(host="127.0.0.1", port=5000, debug=False)
# VisionSense AI

```text
 _   _ _     _             ____                      _     ___ 
| | | (_)___(_) ___  _ __ / ___|  ___ _ __  ___  ___ / \   |_ _|
| | | | / __| |/ _ \| '_ \\___ \ / _ \ '_ \/ __|/ _ \/ _ \   | | 
\ \_/ / \__ \ | (_) | | | |___) |  __/ | | \__ \  __/ ___ \  | | 
 \___/|_|___/_|\___/|_| |_|____/ \___|_| |_|___/\___/_/   \_\___|
```

**Environmental Computer Vision Platform for Real-Time Landscape Scene Classification**

VisionSense AI is an end-to-end deep learning web application that classifies natural landscape scenes using a fine-tuned MobileNetV2 model served through a Flask backend and a responsive browser interface.

---

## Project Overview

VisionSense AI demonstrates the complete deployment workflow of an image classification model, from preprocessing and inference to API communication and frontend visualization.

The application allows a user to upload an image, run inference through a TensorFlow/Keras model, and view the predicted class, confidence score, and probability distribution directly in the browser.

The project is designed as a practical AI deployment system rather than only a notebook-based machine learning experiment.

---

## Key Features

- Real-time landscape scene classification
- Fine-tuned MobileNetV2 model
- TensorFlow/Keras inference backend
- Flask REST API
- Drag-and-drop image upload
- Image preview before inference
- Confidence score display
- Probability distribution visualization
- Multiple prediction support
- Clear Asset reset workflow
- Health check endpoint
- Responsive dark-themed UI
- Modular JavaScript and CSS structure
- Custom favicon
- Git-based project version control

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Python, Flask, Werkzeug |
| AI / ML | TensorFlow, Keras, MobileNetV2 |
| Image Processing | Pillow, NumPy |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Version Control | Git, GitHub |

---

## Model Information

| Item | Details |
|---|---|
| Architecture | MobileNetV2 |
| Framework | TensorFlow / Keras |
| Approach | Transfer Learning |
| Input Size | 224 × 224 × 3 |
| Output | Softmax probability distribution |
| Classes | Buildings, Forest, Glacier, Mountain, Sea, Street |

The model is stored in:

```text
models/image_classifier.keras
```

Class labels are stored in:

```text
models/class_names.json
```

---

## System Architecture

```text
User Browser
    |
    | Upload image
    v
Frontend Interface
HTML / CSS / JavaScript
    |
    | POST /api/v1/predict
    v
Flask REST API
    |
    | Image validation and preprocessing
    v
TensorFlow / Keras Model
MobileNetV2
    |
    | Prediction result
    v
JSON Response
    |
    | Render result
    v
Prediction Card + Probability Bars
```

---

## Inference Pipeline

```text
Image Upload
    |
    v
Validate File
    |
    v
Convert to RGB
    |
    v
Resize to 224 × 224
    |
    v
Apply MobileNetV2 Preprocessing
    |
    v
Run TensorFlow Prediction
    |
    v
Select Highest Probability Class
    |
    v
Return JSON Response
    |
    v
Display Prediction in UI
```

---

## Project Structure

```text
VisionSense-AI/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── models/
│   ├── image_classifier.keras
│   └── class_names.json
│
├── static/
│   ├── favicon.ico
│   ├── css/
│   │   ├── main.css
│   │   └── components/
│   │       ├── analytics.css
│   │       ├── metrics.css
│   │       ├── navbar.css
│   │       └── workspace.css
│   │
│   └── js/
│       ├── main.js
│       └── modules/
│           ├── api.js
│           ├── motion.js
│           ├── state.js
│           ├── ui.js
│           └── upload.js
│
└── templates/
    └── index.html
```

---

## API Endpoints

### Health Check

```http
GET /health
```

Example response:

```json
{
  "status": "online",
  "model_loaded": true,
  "classes_loaded": true
}
```

### Prediction

```http
POST /api/v1/predict
```

Request type:

```text
multipart/form-data
```

Required field:

```text
image
```

The response contains:

- predicted class
- confidence percentage
- confidence badge
- probability distribution
- inference metadata

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/cyberkaleem/VisionSense-AI.git
cd VisionSense-AI
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks script execution, use:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\venv\Scripts\Activate.ps1
```

Windows Command Prompt:

```cmd
venv\Scripts\activate.bat
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

### 6. Open in Browser

```text
http://127.0.0.1:5000
```

---

## Usage

1. Start the Flask server.
2. Open the application in a browser.
3. Upload a JPG or PNG image.
4. Click **Run Inference**.
5. View the predicted class, confidence score, and probability distribution.
6. Click **Clear Asset** to reset and test another image.

---

## Supported Classes

| Class |
|---|
| Buildings |
| Forest |
| Glacier |
| Mountain |
| Sea |
| Street |

---

## Current Status

| Area | Status |
|---|---|
| Frontend UI | Complete |
| Flask Backend | Complete |
| TensorFlow Inference | Complete |
| API Integration | Complete |
| Probability Visualization | Complete |
| Clear Asset Workflow | Complete |
| Local Testing | Complete |


---

## Future Improvements

- Public deployment using Render or a similar hosting platform
- README screenshots and visual documentation
- Training curves and evaluation artifacts
- Confusion matrix documentation
- Docker support
- Batch image prediction
- Prediction history
- Improved model evaluation documentation
- CI/CD pipeline

---

## Author

**KALEEMULLAH S**

Computer Science Student  
Interests: Artificial Intelligence, Computer Vision, Cybersecurity, Software Engineering

GitHub: [cyberkaleem](https://github.com/cyberkaleem)

---

## License

This project is intended for educational and portfolio purposes.

A formal open-source license can be added in a future release.
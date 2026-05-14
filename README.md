# CardioCare: Intelligent Clinical Decision Support System (CDSS)

An enterprise-grade, full-stack medical web application built to predict heart disease risk using a Random Forest machine learning model. This project goes beyond basic prediction by implementing **Explainable AI (XAI)** using SHAP, longitudinal patient tracking, and a dynamic dashboard analytics system.

---

## 🚀 Key Features & Functionalities

### 1. Pre-Trained Machine Learning Pipeline
*   **Instant Predictions:** The backend uses a highly optimized Random Forest model trained on 75,000 patient records. Instead of training on startup, it uses `joblib` to load a pre-trained `rf_model_v2.pkl` file, dropping server start times to milliseconds.
*   **Explainable AI (SHAP):** The model doesn't just output "High Risk". It uses mathematical Game Theory (SHAP) to tell the doctor *exactly* which clinical feature (e.g., Blood Pressure, Cholesterol) drove the prediction and by what precise percentage.

### 2. Clinical Dashboard & Analytics
*   **Global Clinic Metrics:** A comprehensive dashboard displaying aggregated data of the entire clinic, including Risk Distributions and Patient Demographics using interactive Recharts.
*   **Individual Patient Analytics:** Clicking a specific patient opens a dedicated dashboard tracking their health over time. 
*   **Dual-Axis Vitals Graph:** Maps Blood Pressure, Cholesterol, and ST Depression simultaneously over a chronological timeline so doctors can see if a patient's health is improving or deteriorating.

### 3. Patient Management System (CRUD)
*   **Relational Database:** Built with Python's SQLAlchemy and SQLite (`clinic_v3.db`).
*   **Longitudinal Tracking:** Patients are registered to a secure Roster. Every assessment run is tied directly to that specific patient, allowing the system to build an ongoing medical history rather than isolated data points.

### 4. PDF Reporting Engine
*   **Downloadable Medical Reports:** Every individual assessment can be exported as a professional PDF document. It automatically attaches the Clinic Name, Attending Physician, Patient Demographics, the AI Confidence Score, and the Explainable AI breakdown for official medical filing.

---

## 🛠 Tech Stack
*   **Frontend:** React, Vite, Tailwind CSS, Recharts, Lucide Icons
*   **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-CORS
*   **Machine Learning:** Scikit-Learn (Random Forest), Pandas, NumPy, SHAP, Joblib

---

## ⚙️ How to Initialize & Run the Project

If you are running this project for the first time, follow these steps strictly:

### Step 1: Start the Backend (Python/Flask)
1. Open a terminal and navigate to the root directory (where `app.py` is located).
2. *(Optional but recommended)* Create and activate a virtual environment.
3. Install the required Python packages:
   ```bash
   pip install flask flask-cors flask-sqlalchemy pandas numpy scikit-learn shap joblib werkzeug
   ```
4. Run the Flask server:
   ```bash
   python app.py
   ```
   *Note: Upon running for the first time, the backend will auto-generate the `clinic_v3.db` database file and automatically populate it with 15 dummy patients so you have instant data to interact with!*

### Step 2: Start the Frontend (React/Vite)
1. Open a **second, separate terminal window**.
2. Navigate into the `frontend` folder:
   ```bash
   cd frontend
   ```
3. Install the required Node packages:
   ```bash
   npm install
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
5. Open your browser and go to the local link provided (usually `http://localhost:5173`).

### Login Credentials
To access the system, use the default administrator account:
*   **Username:** `admin`
*   **Password:** `password123`

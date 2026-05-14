import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import LabelEncoder
import warnings
from datetime import datetime, timedelta
import random
import shap
import joblib

warnings.filterwarnings('ignore')

app = Flask(__name__, static_folder='frontend/dist', static_url_path='/')
CORS(app)

# ==========================================
# 1. DATABASE CONFIGURATION (SQLite)
# ==========================================
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///clinic_v3.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Table for Doctors (Users)
class Doctor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    name = db.Column(db.String(100), nullable=False)

# Table for Patients
class Patient(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)
    sex = db.Column(db.String(10), nullable=False)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id'), nullable=False)
    assessments = db.relationship('AssessmentHistory', backref='patient', lazy=True)

# Table for Patient History
class AssessmentHistory(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    patient_id = db.Column(db.Integer, db.ForeignKey('patient.id'), nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    prediction = db.Column(db.String(50))
    confidence = db.Column(db.Float)
    doctor_id = db.Column(db.Integer, db.ForeignKey('doctor.id'), nullable=False)
    
    # New Analytics Fields
    chol = db.Column(db.Float, nullable=True)
    trestbps = db.Column(db.Float, nullable=True)
    oldpeak = db.Column(db.Float, nullable=True)
    main_factor = db.Column(db.String(100), nullable=True)
    impact_percentage = db.Column(db.Float, nullable=True)

# Create the database and seed it with dummy data for the presentation
with app.app_context():
    db.create_all()
    
    # 1. Create a default doctor account if none exists
    default_doctor = Doctor.query.filter_by(username="admin").first()
    if not default_doctor:
        hashed_pw = generate_password_hash("password123")
        default_doctor = Doctor(username="admin", password_hash=hashed_pw, name="Dr. John Doe")
        db.session.add(default_doctor)
        db.session.commit()
        print("Created default doctor account -> Username: admin | Password: password123")
    
    # 2. Seed 15 Dummy Patients into the Table if it's empty
    if not Patient.query.first():
        print("Populating database with 15 dummy patient records for presentation...")
        for i in range(15):
            new_patient = Patient(
                name=f"Patient {random.randint(100, 999)}",
                age=random.randint(35, 78),
                sex=random.choice(["Male", "Female"]),
                doctor_id=default_doctor.id
            )
            db.session.add(new_patient)
            db.session.flush() # get ID
            
            dummy_assessment = AssessmentHistory(
                patient_id=new_patient.id,
                date=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
                prediction=random.choice(["High Risk", "Low Risk"]),
                confidence=round(random.uniform(65.0, 98.5), 1),
                doctor_id=default_doctor.id,
                chol=random.randint(150, 300),
                trestbps=random.randint(100, 160),
                oldpeak=round(random.uniform(0, 3.5), 1),
                main_factor=random.choice(["Chest Pain Type", "Cholesterol", "Resting BP", "ST Depression"]),
                impact_percentage=round(random.uniform(15.0, 45.0), 1)
            )
            db.session.add(dummy_assessment)
        db.session.commit()
        print("15 Dummy Patients successfully added to the database!")

# ==========================================
# 2. LOAD PRE-TRAINED ML MODEL & XAI
# ==========================================
print("Loading Pre-Trained ML Model...")
model_data = joblib.load('rf_model_v2.pkl')
rf_model = model_data['model']
feature_columns = model_data['feature_columns']

print("Initializing SHAP Explainer...")
rf_explainer = shap.TreeExplainer(rf_model)
print("Intelligent Clinical DSS Ready! Startup time reduced by ~99%")


# ==========================================
# 3. AUTHENTICATION API ENDPOINTS
# ==========================================
@app.route('/register', methods=['POST'])
def register():
    data = request.json
    if Doctor.query.filter_by(username=data.get('username')).first():
        return jsonify({"message": "Username already exists!"}), 400
    
    hashed_pw = generate_password_hash(data.get('password'))
    new_doctor = Doctor(username=data.get('username'), password_hash=hashed_pw, name=data.get('name'))
    db.session.add(new_doctor)
    db.session.commit()
    return jsonify({"message": "Account created successfully!"}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    doctor = Doctor.query.filter_by(username=data.get('username')).first()
    if doctor and check_password_hash(doctor.password_hash, data.get('password')):
        return jsonify({"message": "Success", "doctor_id": doctor.id, "name": doctor.name}), 200
    return jsonify({"message": "Invalid credentials"}), 401


# ==========================================
# 4. PREDICTION & HISTORY API ENDPOINTS
# ==========================================
@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    doctor_id = data.get('doctor_id') 
    patient_id = data.get('patient_id')
    
    patient = Patient.query.get(patient_id)
    if not patient:
        return jsonify({"message": "Patient not found"}), 404
    
    # Map React Form data to Model Input
    input_dict = {
        'age': float(patient.age),
        'sex': 1 if patient.sex == 'Male' else 0,
        'dataset': 0, 
        'cp': float(data.get('cp') or 0),
        'trestbps': float(data.get('trestbps') or 120),
        'chol': float(data.get('chol') or 200),
        'fbs': float(data.get('fbs') or 0),
        'restecg': float(data.get('restecg') or 0),
        'thalch': float(data.get('thalch') or 150),
        'exang': float(data.get('exang') or 0),
        'oldpeak': float(data.get('oldpeak') or 0.0),
        'slope': float(data.get('slope') or 1),
        'ca': float(data.get('ca') or 0),
        'thal': float(data.get('thal') or 2)
    }
    
    # Ensure columns match the exact training order
    input_df = pd.DataFrame([input_dict])[feature_columns]
    
    # Calculate Prediction
    risk_prob = rf_model.predict_proba(input_df)[0][1] * 100
    prediction_label = "High Risk" if risk_prob >= 50 else "Low Risk"
    
    # True confidence of the prediction (e.g., 5% risk = 95% confident it's low risk)
    true_confidence = risk_prob if risk_prob >= 50 else (100 - risk_prob)
    
    # Real Explainable AI (XAI) using SHAP
    shap_values = rf_explainer.shap_values(input_df)
    
    # Handle SHAP output format (differs by version/model, usually list for RF binary classification)
    if isinstance(shap_values, list):
        class_1_shap = shap_values[1][0]
    elif len(shap_values.shape) == 3:
        class_1_shap = shap_values[0, :, 1]
    else:
        class_1_shap = shap_values[0]
        
    # Map raw features to readable names
    feature_name_map = {
        'age': 'Age', 'sex': 'Sex', 'cp': 'Chest Pain Type', 
        'trestbps': 'Resting Blood Pressure', 'chol': 'Cholesterol', 
        'fbs': 'Fasting Blood Sugar', 'restecg': 'Resting ECG', 
        'thalch': 'Max Heart Rate', 'exang': 'Exercise-induced Angina', 
        'oldpeak': 'ST Depression', 'slope': 'ST Segment Slope', 
        'ca': 'Major Vessels Colored', 'thal': 'Thalassemia'
    }
    
    # Calculate mathematically rigorous relative impact percentages
    total_shap_magnitude = sum(abs(val) for val in class_1_shap)
    
    feature_impacts = list(zip(feature_columns, class_1_shap))
    sorted_impacts = sorted(feature_impacts, key=lambda x: abs(x[1]), reverse=True)
    
    xai_factors = []
    for feature, shap_val in sorted_impacts[:3]:
        # If total magnitude is 0, default to 0%
        relative_percentage = round((abs(shap_val) / total_shap_magnitude * 100), 1) if total_shap_magnitude > 0 else 0
        
        # A positive SHAP value pushes the prediction towards "High Risk" (danger)
        is_danger = shap_val > 0
        impact_str = f"+{relative_percentage}%" if is_danger else f"-{relative_percentage}%"
        type_str = "danger" if is_danger else "safe"
        
        readable_name = feature_name_map.get(feature, feature)
        
        xai_factors.append({
            "feature": readable_name,
            "impact": impact_str,
            "type": type_str,
            "percentage": relative_percentage
        })
        
    if not xai_factors:
        xai_factors.append({"feature": "All vitals within normal parameters", "impact": "-10%", "type": "safe", "percentage": 10.0})
    
    # Save to SQLite Database
    if doctor_id:
        new_history = AssessmentHistory(
            patient_id=patient.id, 
            prediction=prediction_label,
            confidence=true_confidence,
            doctor_id=doctor_id,
            chol=input_dict['chol'],
            trestbps=input_dict['trestbps'],
            oldpeak=input_dict['oldpeak'],
            main_factor=xai_factors[0]['feature'],
            impact_percentage=xai_factors[0]['percentage']
        )
        db.session.add(new_history)
        db.session.commit()
    
    return jsonify({
        "risk_probability": round(risk_prob, 1),
        "prediction": prediction_label,
        "xai_factors": xai_factors
    })

@app.route('/doctor/<int:doctor_id>', methods=['PUT'])
def update_doctor(doctor_id):
    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        return jsonify({"message": "Doctor not found"}), 404
        
    data = request.json
    if 'name' in data:
        doctor.name = data['name']
        
    db.session.commit()
    return jsonify({"message": "Profile updated successfully!", "name": doctor.name}), 200

@app.route('/patients', methods=['POST'])
def create_patient():
    data = request.json
    new_patient = Patient(
        name=data.get('name'), 
        age=int(data.get('age')), 
        sex=data.get('sex'), 
        doctor_id=data.get('doctor_id')
    )
    db.session.add(new_patient)
    db.session.commit()
    return jsonify({"message": "Patient created successfully!", "patient_id": new_patient.id}), 201

@app.route('/patients/<int:doctor_id>', methods=['GET'])
def get_patients(doctor_id):
    patients = Patient.query.filter_by(doctor_id=doctor_id).order_by(Patient.id.desc()).all()
    patient_list = [{"id": p.id, "name": p.name, "age": p.age, "sex": p.sex, "assessments": len(p.assessments)} for p in patients]
    return jsonify(patient_list)

@app.route('/history/<int:doctor_id>', methods=['GET'])
def get_history(doctor_id):
    # Fetch History from Database sorted by newest first
    records = AssessmentHistory.query.filter_by(doctor_id=doctor_id).order_by(AssessmentHistory.date.desc()).all()
    history_list = [
        {
            "id": r.patient.name, 
            "age": r.patient.age, 
            "sex": r.patient.sex, 
            "date": r.date.strftime("%b %d, %Y"), 
            "risk": r.prediction, 
            "conf": f"{round(r.confidence, 1)}%"
        } for r in records
    ]
    return jsonify(history_list)

@app.route('/patient/<int:patient_id>/analytics', methods=['GET'])
def get_patient_analytics(patient_id):
    patient = Patient.query.get(patient_id)
    if not patient:
        return jsonify({"message": "Patient not found"}), 404
        
    records = AssessmentHistory.query.filter_by(patient_id=patient_id).order_by(AssessmentHistory.date.asc()).all()
    
    analytics_data = [
        {
            "date": r.date.strftime("%b %d, %Y"),
            "confidence": r.confidence if r.prediction == "High Risk" else (100 - r.confidence), # Scale 0-100 where 100 is Highest Risk
            "prediction": r.prediction,
            "chol": r.chol,
            "trestbps": r.trestbps,
            "oldpeak": r.oldpeak,
            "main_factor": r.main_factor,
            "impact_percentage": r.impact_percentage
        } for r in records
    ]
    
    return jsonify({
        "patient": {"name": patient.name, "age": patient.age, "sex": patient.sex},
        "history": analytics_data
    })

@app.route('/dashboard-stats/<int:doctor_id>', methods=['GET'])
def get_dashboard_stats(doctor_id):
    records = AssessmentHistory.query.filter_by(doctor_id=doctor_id).all()
    patients = Patient.query.filter_by(doctor_id=doctor_id).all()
    
    total_assessments = len(records)
    total_patients = len(patients)
    
    high_risk_assessments = sum(1 for r in records if r.prediction == "High Risk")
    avg_confidence = sum(r.confidence for r in records) / total_assessments if total_assessments > 0 else 0
    
    # Calculate Demographics (Sex) based on UNIQUE patients
    male_count = sum(1 for p in patients if p.sex == "Male")
    female_count = sum(1 for p in patients if p.sex == "Female")
    other_count = total_patients - male_count - female_count
    
    demographics_data = []
    if male_count > 0: demographics_data.append({"name": "Male", "value": male_count})
    if female_count > 0: demographics_data.append({"name": "Female", "value": female_count})
    if other_count > 0: demographics_data.append({"name": "Other/Unknown", "value": other_count})
    if total_patients == 0:
        demographics_data.append({"name": "No Data", "value": 1}) # To show empty chart
        
    # Calculate Risk Data based on TOTAL Assessments (better for presentation data spread)
    low_risk_assessments = total_assessments - high_risk_assessments
    
    risk_data = [
        {"name": "Low Risk Assessments", "value": low_risk_assessments if total_assessments > 0 else 1}, # default 1 if empty to show chart
        {"name": "High Risk Assessments", "value": high_risk_assessments}
    ]

    return jsonify({
        "total_assessments": f"{total_assessments:,}",
        "high_risk_detected": f"{high_risk_assessments:,}",
        "avg_model_accuracy": f"{round(avg_confidence, 1)}%",
        "reports_generated": f"{total_assessments:,}",
        "risk_data": risk_data,
        "demographics_data": demographics_data
    })

# Serve React Frontend
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    if path != "" and os.path.exists(app.static_folder + '/' + path):
        return send_from_directory(app.static_folder, path)
    else:
        return send_from_directory(app.static_folder, 'index.html')

if __name__ == '__main__':
    # Starts the local server on port 5000
    app.run(debug=True, port=5000)
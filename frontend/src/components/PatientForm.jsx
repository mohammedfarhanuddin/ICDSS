import { useState } from 'react';
import { User, Activity, AlertCircle, FileDigit } from 'lucide-react';

export default function PatientForm({ onSubmit, isLoading, error, selectedPatient, onChangePatient }) {
  const [formData, setFormData] = useState({
    cp: '', trestbps: '', chol: '', fbs: '0', 
    restecg: '', thalch: '', exang: '0', oldpeak: '', slope: '', ca: '', thal: ''
  });

  if (!selectedPatient) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center animate-fade-in">
        <AlertCircle size={48} className="mx-auto text-slate-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Patient Selected</h2>
        <p className="text-slate-500 mb-6">Please select a patient from the roster to start an assessment.</p>
        <button onClick={onChangePatient} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
          Go to Patient Roster
        </button>
      </div>
    );
  }

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});
  const handleSubmit = (e) => { e.preventDefault(); onSubmit(formData); };

  const inputClass = "w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-slate-900 transition-all font-medium shadow-sm";

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Comprehensive Patient Assessment</h2>
        <p className="text-slate-500 mt-2">Enter all 13 clinical parameters required for the Random Forest model.</p>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 border border-red-200 rounded-lg flex items-center gap-2">
          <AlertCircle size={20} /> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Demographics */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-50">
            <div className="flex items-center gap-2">
              <User className="text-indigo-600" /> <h3 className="text-lg font-semibold">Patient Demographics</h3>
            </div>
            <button type="button" onClick={onChangePatient} className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-lg transition-colors">
              Change Patient
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-2">Full Name</label>
              <div className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium">
                {selectedPatient.name}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-2">Age</label>
              <div className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium">
                {selectedPatient.age}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-500 mb-2">Sex</label>
              <div className="w-full p-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium">
                {selectedPatient.sex}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Vitals & Symptoms */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-50">
            <Activity className="text-indigo-600" /> <h3 className="text-lg font-semibold">Vitals & Symptoms</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Chest Pain Type (0-3)</label>
              <input type="number" name="cp" min="0" max="3" required onChange={handleChange} className={inputClass} placeholder="0: Typical Angina" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Resting BP (mm Hg)</label>
              <input type="number" min="50" max="250" name="trestbps" required onChange={handleChange} className={inputClass} placeholder="e.g. 120" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Max Heart Rate Achieved</label>
              <input type="number" min="50" max="220" name="thalch" required onChange={handleChange} className={inputClass} placeholder="e.g. 150" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Exercise-Induced Angina</label>
              <select name="exang" onChange={handleChange} className={inputClass} defaultValue="0">
                <option value="0">No (0)</option>
                <option value="1">Yes (1)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Fasting Blood Sugar &gt; 120 mg/dl</label>
              <select name="fbs" onChange={handleChange} className={inputClass} defaultValue="0">
                <option value="0">False (0)</option>
                <option value="1">True (1)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: Test Results */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-50">
            <FileDigit className="text-indigo-600" /> <h3 className="text-lg font-semibold">Clinical Test Results</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Cholesterol (mg/dl)</label>
              <input type="number" min="100" max="600" name="chol" required onChange={handleChange} className={inputClass} placeholder="e.g. 200" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Resting ECG Results (0-2)</label>
              <input type="number" name="restecg" min="0" max="2" required onChange={handleChange} className={inputClass} placeholder="0: Normal" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">ST Depression (Oldpeak)</label>
              <input type="number" min="0" max="10" step="0.1" name="oldpeak" required onChange={handleChange} className={inputClass} placeholder="e.g. 1.5" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Slope of Peak ST Segment (0-2)</label>
              <input type="number" name="slope" min="0" max="2" required onChange={handleChange} className={inputClass} placeholder="1: Flat" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Major Vessels Colored (0-3)</label>
              <input type="number" name="ca" min="0" max="3" required onChange={handleChange} className={inputClass} placeholder="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Thalassemia (0-3)</label>
              <input type="number" name="thal" min="0" max="3" required onChange={handleChange} className={inputClass} placeholder="2: Normal" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button disabled={isLoading} type="submit" className="w-full md:w-auto px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-sm hover:bg-indigo-700 transition disabled:opacity-70">
            {isLoading ? 'Running ML Pipeline...' : 'Generate Prediction & SHAP Analysis'}
          </button>
        </div>
      </form>
    </div>
  );
}
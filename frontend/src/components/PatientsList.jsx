import { useState, useEffect } from 'react';
import { Users, UserPlus, Activity, Clock } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function PatientsList({ doctorId, onAssess, onViewAnalytics }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', age: '', sex: 'Male' });

  const fetchPatients = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/patients/${doctorId}`);
      const data = await res.json();
      setPatients(data);
    } catch (err) {
      console.error("Failed to fetch patients", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId) fetchPatients();
  }, [doctorId]);

  const handleCreatePatient = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/patients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, doctor_id: doctorId })
      });
      if (res.ok) {
        setShowNewForm(false);
        setFormData({ name: '', age: '', sex: 'Male' });
        fetchPatients();
      }
    } catch (err) {
      console.error("Failed to create patient");
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Patient Roster</h2>
          <p className="text-slate-500">Manage your patients and run clinical assessments.</p>
        </div>
        <button 
          onClick={() => setShowNewForm(!showNewForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          <UserPlus size={20} /> New Patient
        </button>
      </div>

      {showNewForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-8 animate-fade-in">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Register New Patient</h3>
          <form onSubmit={handleCreatePatient} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
              <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:bg-white" placeholder="John Doe" />
            </div>
            <div className="w-full md:w-32">
              <label className="block text-sm font-medium text-slate-700 mb-2">Age</label>
              <input required type="number" min="0" max="120" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:bg-white" placeholder="e.g. 45" />
            </div>
            <div className="w-full md:w-40">
              <label className="block text-sm font-medium text-slate-700 mb-2">Sex</label>
              <select value={formData.sex} onChange={e => setFormData({...formData, sex: e.target.value})} className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:bg-white">
                <option>Male</option>
                <option>Female</option>
              </select>
            </div>
            <button type="submit" className="w-full md:w-auto px-6 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition">Save Patient</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-8 text-center text-slate-500">Loading patients...</div>
        ) : patients.length === 0 ? (
          <div className="col-span-full p-8 text-center text-slate-500 bg-white rounded-xl border border-slate-100">
            No patients registered yet. Click "New Patient" to get started.
          </div>
        ) : (
          patients.map(patient => (
            <div key={patient.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{patient.name}</h3>
                  <p className="text-sm text-slate-500">{patient.age} years old • {patient.sex}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-slate-600 mb-6 bg-slate-50 p-2 rounded-lg">
                <Clock size={16} className="text-slate-400" />
                {patient.assessments} Past Assessments
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => onAssess(patient)}
                  className="flex-1 flex justify-center items-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-600 font-medium rounded-lg hover:bg-indigo-100 transition text-sm"
                >
                  <Activity size={16} /> Assess
                </button>
                <button 
                  onClick={() => onViewAnalytics(patient)}
                  className="flex-1 flex justify-center items-center gap-2 px-3 py-2 bg-slate-50 text-slate-700 font-medium rounded-lg hover:bg-slate-100 border border-slate-200 transition text-sm"
                >
                  <Clock size={16} /> Analytics
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

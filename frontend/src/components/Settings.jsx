import { useState, useEffect } from 'react';
import { Shield, User, Bell, Database, Check } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function Settings({ doctorId, doctorName, onUpdateDoctor }) {
  const [name, setName] = useState(doctorName || '');
  const [clinicName, setClinicName] = useState('CardioCare Central');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedClinic = localStorage.getItem('clinicName');
    if (savedClinic) setClinicName(savedClinic);
  }, []);

  const handleSave = async () => {
    try {
      // Save clinic locally
      localStorage.setItem('clinicName', clinicName);
      
      // Save doctor name to DB
      const res = await fetch(`${API_BASE_URL}/doctor/${doctorId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      
      if (res.ok) {
        onUpdateDoctor(name);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error("Failed to save settings", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">System Settings</h2>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-50">
            <Database className="text-indigo-600" />
            <h3 className="text-lg font-semibold text-slate-800">Machine Learning Model</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-700">Strict High-Risk Threshold</p>
                <p className="text-sm text-slate-500">Alerts if risk is &gt; 50% instead of standard 60%</p>
              </div>
              <input type="checkbox" className="w-5 h-5 text-indigo-600" defaultChecked />
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-slate-700">Auto-Generate XAI Reports</p>
                <p className="text-sm text-slate-500">Always calculate SHAP factors on every assessment</p>
              </div>
              <input type="checkbox" className="w-5 h-5 text-indigo-600" defaultChecked />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-50">
            <User className="text-indigo-600" />
            <h3 className="text-lg font-semibold text-slate-800">Clinic Profile</h3>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Clinic Name</label>
              <input type="text" value={clinicName} onChange={e => setClinicName(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Lead Physician</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button onClick={handleSave} className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition shadow-sm">
            {saved ? <><Check size={20} /> Saved!</> : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
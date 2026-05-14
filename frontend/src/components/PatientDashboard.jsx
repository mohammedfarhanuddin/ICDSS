import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, ReferenceLine } from 'recharts';
import { Activity, HeartPulse, AlertCircle, ArrowLeft } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function PatientDashboard({ patientId, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/patient/${patientId}/analytics`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Failed to fetch patient analytics", err);
      } finally {
        setLoading(false);
      }
    };
    if (patientId) fetchAnalytics();
  }, [patientId]);

  if (loading) {
    return <div className="p-10 text-center text-slate-500 flex justify-center items-center gap-2 animate-pulse"><Activity /> Loading Patient Analytics...</div>;
  }

  if (!data || data.history.length === 0) {
    return (
      <div className="max-w-3xl mx-auto mt-20 text-center animate-fade-in bg-white p-12 rounded-xl shadow-sm border border-slate-100">
        <AlertCircle size={48} className="mx-auto text-slate-400 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Assessments Found</h2>
        <p className="text-slate-500 mb-6">Run your first clinical assessment for {data?.patient?.name || "this patient"} to start tracking health trends.</p>
        <button onClick={onBack} className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">Go Back</button>
      </div>
    );
  }

  const { patient, history } = data;

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="p-2 bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 rounded-lg transition">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{patient.name}'s Analytics</h1>
          <p className="text-slate-500 mt-1">{patient.age} years old • {patient.sex} • {localStorage.getItem('clinicName') || "CardioCare"} Patient</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Risk Trajectory Graph */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity className="text-indigo-500" /> Longitudinal Risk Trajectory
          </h3>
          <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorConf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{fontSize: 12}} stroke="#94a3b8" label={{ value: 'Risk Confidence (%)', angle: -90, position: 'insideLeft', style: { fill: '#64748b' } }} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <ReferenceLine y={50} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'top', value: 'High Risk Threshold', fill: '#ef4444', fontSize: 12 }} />
                  <Area type="monotone" dataKey="confidence" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorConf)" name="High Risk Probability" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          <p className="text-sm text-slate-500 mt-4 text-center">Tracking AI model confidence over time. Scores &gt; 50% denote High Risk.</p>
        </div>

        {/* Vitals Dual-Axis Graph */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <HeartPulse className="text-indigo-500" /> Clinical Vitals Trends
          </h3>
          <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#94a3b8" />
                  
                  {/* Left Axis for BP and Chol */}
                  <YAxis yAxisId="left" tick={{fontSize: 12}} stroke="#94a3b8" label={{ value: 'BP / Chol', angle: -90, position: 'insideLeft', style: { fill: '#64748b' } }} />
                  
                  {/* Right Axis for Oldpeak */}
                  <YAxis yAxisId="right" orientation="right" tick={{fontSize: 12}} stroke="#94a3b8" label={{ value: 'ST Depr.', angle: 90, position: 'insideRight', style: { fill: '#64748b' } }} />
                  
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  
                  <Line yAxisId="left" type="monotone" dataKey="chol" stroke="#f59e0b" strokeWidth={3} name="Cholesterol (mg/dl)" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="left" type="monotone" dataKey="trestbps" stroke="#3b82f6" strokeWidth={3} name="Resting BP (mmHg)" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" dataKey="oldpeak" stroke="#8b5cf6" strokeWidth={3} name="ST Depression" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
        </div>

        {/* Detailed History Table */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Assessment Log</h3>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">Prediction</th>
                    <th className="p-3 font-semibold">Confidence</th>
                    <th className="p-3 font-semibold">Primary Risk Factor (SHAP)</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((record, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="p-3 text-slate-600 font-medium">{record.date}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${record.prediction === 'High Risk' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                          {record.prediction}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{record.confidence.toFixed(1)}%</td>
                      <td className="p-3">
                        {record.main_factor ? (
                          <span className="flex items-center gap-1 text-slate-700">
                            {record.main_factor} 
                            <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-600">
                              {record.impact_percentage}% Impact
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">No data</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </div>
      </div>
    </div>
  );
}

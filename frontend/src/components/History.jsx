import { useEffect, useState } from 'react';
import { Clock, Search, Filter, Activity } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function History({ doctorId }) {
  const [pastAssessments, setPastAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch from the real SQLite database via Flask!
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/history/${doctorId}`);
        const data = await res.json();
        setPastAssessments(data);
      } catch (err) {
        console.error("Failed to fetch history");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [doctorId]);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Assessment History</h2>
          <p className="text-slate-500">Live database records for your clinic.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500 flex justify-center items-center gap-2">
             <Activity className="animate-pulse" /> Loading records from database...
          </div>
        ) : pastAssessments.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
             No patient assessments found yet. Run an assessment to see it here!
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-100">
                <th className="p-4 font-medium">Patient Name</th>
                <th className="p-4 font-medium">Age & Sex</th>
                <th className="p-4 font-medium">Assessment Date</th>
                <th className="p-4 font-medium">Prediction</th>
                <th className="p-4 font-medium">Model Confidence</th>
              </tr>
            </thead>
            <tbody>
              {pastAssessments.map((record, idx) => (
                <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-medium text-slate-900">{record.id}</td>
                  <td className="p-4 text-slate-600">{record.age} y/o {record.sex}</td>
                  <td className="p-4 text-slate-600 flex items-center gap-2"><Clock size={16} className="text-slate-400"/> {record.date}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${record.risk === 'High Risk' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {record.risk}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 font-medium">{record.conf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
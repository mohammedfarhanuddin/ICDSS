import { useState, useEffect } from 'react';
import { Users, Activity, HeartPulse, FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { API_BASE_URL } from '../config';

export default function DashboardHome({ onStart, doctorId }) {
  const [dashboardData, setDashboardData] = useState({
    total_assessments: '0',
    high_risk_detected: '0',
    avg_model_accuracy: '0%',
    reports_generated: '0',
    risk_data: [],
    demographics_data: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/dashboard-stats/${doctorId}`);
        const data = await res.json();
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    if (doctorId) {
      fetchStats();
    }
  }, [doctorId]);

  const stats = [
    { label: 'Total Assessments', value: dashboardData.total_assessments, icon: Users, color: 'bg-indigo-100 text-indigo-600' },
    { label: 'High Risk Detected', value: dashboardData.high_risk_detected, icon: Activity, color: 'bg-red-100 text-red-600' },
    { label: 'Avg Model Confidence', value: dashboardData.avg_model_accuracy, icon: HeartPulse, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Reports Generated', value: dashboardData.reports_generated, icon: FileText, color: 'bg-blue-100 text-blue-600' },
  ];

  const COLORS_RISK = ['#10b981', '#ef4444']; // Emerald, Red
  const COLORS_DEMO = ['#3b82f6', '#ec4899', '#94a3b8']; // Blue (Male), Pink (Female), Gray (Unknown)

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-2">Intelligent Clinical Decision Support System</p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-40 text-slate-500">
           <Activity className="animate-pulse mr-2" /> Loading live statistics...
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center gap-4">
                  <div className={`p-4 rounded-lg ${stat.color}`}>
                    <Icon size={24} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                    <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 flex flex-col">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Overall Assessment Risk Distribution</h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={dashboardData.risk_data} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {dashboardData.risk_data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_RISK[index % COLORS_RISK.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80 flex flex-col">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Patient Demographics (Sex)</h3>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={dashboardData.demographics_data} innerRadius={0} outerRadius={80} paddingAngle={2} dataKey="value">
                      {dashboardData.demographics_data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_DEMO[index % COLORS_DEMO.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {/* CTA Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-2">Ready for a new assessment?</h2>
          <p className="text-indigo-100">Run the Big Data pipeline and generate XAI visual insights.</p>
        </div>
        <button onClick={onStart} className="mt-6 md:mt-0 px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl shadow hover:bg-slate-50 transition-colors">
          Start Assessment
        </button>
      </div>
    </div>
  );
}
import { useState } from 'react';
import DashboardLayout from './components/DashboardLayout';
import DashboardHome from './components/DashboardHome';
import PatientForm from './components/PatientForm';
import RiskResult from './components/RiskResult';
import History from './components/History';
import Settings from './components/Settings';
import PatientsList from './components/PatientsList';
import PatientDashboard from './components/PatientDashboard';
import Login from './components/Login'; // Import Login!
import { API_BASE_URL } from './config';

export default function App() {
  const [user, setUser] = useState(null); // Tracks the logged-in doctor
  const [activeTab, setActiveTab] = useState('dashboard');
  const [result, setResult] = useState(null);
  const [xaiData, setXaiData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  // If nobody is logged in, show the Login screen ONLY
  if (!user) {
    return <Login onLogin={(doctorData) => setUser(doctorData)} />;
  }

  const handleAssessmentSubmit = async (formData) => {
    setIsLoading(true); setError(null);
    try {
      // Include doctor_id and patient_id
      const payload = { 
        ...formData, 
        doctor_id: user.doctor_id,
        patient_id: selectedPatient?.id 
      };
      
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Server error");
      const data = await response.json();
      
      setResult({ risk_probability: data.risk_probability, prediction: data.prediction });
      setXaiData(data.xai_factors);
      setIsLoading(false);
      setActiveTab('result');
    } catch (err) {
      setError("Failed to connect to the prediction API.");
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (activeTab === 'dashboard') return <DashboardHome onStart={() => setActiveTab('patients')} doctorId={user.doctor_id} />;
    
    if (activeTab === 'patients') return (
      <PatientsList 
        doctorId={user.doctor_id} 
        onAssess={(patient) => {
          setSelectedPatient(patient);
          setActiveTab('assessment');
        }} 
        onViewAnalytics={(patient) => {
          setSelectedPatient(patient);
          setActiveTab('patient_dashboard');
        }}
      />
    );
    
    if (activeTab === 'patient_dashboard') return (
      <PatientDashboard 
        patientId={selectedPatient?.id} 
        onBack={() => setActiveTab('patients')} 
      />
    );
    
    if (activeTab === 'assessment') return (
      <PatientForm 
        onSubmit={handleAssessmentSubmit} 
        isLoading={isLoading} 
        error={error} 
        selectedPatient={selectedPatient}
        onChangePatient={() => setActiveTab('patients')}
      />
    );
    
    if (activeTab === 'result') return <RiskResult result={result} xaiData={xaiData} doctorName={user.name} patient={selectedPatient} onReset={() => setActiveTab('dashboard')} />;
    if (activeTab === 'history') return <History doctorId={user.doctor_id} />; 
    if (activeTab === 'settings') return <Settings doctorId={user.doctor_id} doctorName={user.name} onUpdateDoctor={(name) => setUser({...user, name})} onLogout={() => setUser(null)} />;
  };

  return (
    <DashboardLayout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={() => setUser(null)}>
      {renderContent()}
    </DashboardLayout>
  );
}
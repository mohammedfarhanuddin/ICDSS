import { useState } from 'react';
import { Heart, User, Lock, Mail } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({ name: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    const endpoint = isRegistering ? `${API_BASE_URL}/register` : `${API_BASE_URL}/login`;
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || "Error occurred");
      
      if (isRegistering) {
        setMsg("Account created! Please log in.");
        setIsRegistering(false);
      } else {
        onLogin({ doctor_id: data.doctor_id, name: data.name }); // Send user info to App.jsx
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">
        <div className="flex items-center justify-center gap-2 text-indigo-600 font-bold text-3xl mb-8">
          <Heart size={32} fill="currentColor" /> CardioCare
        </div>
        
        <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">
          {isRegistering ? "Create Doctor Account" : "Doctor Portal Login"}
        </h2>

        {error && <div className="p-3 bg-red-100 text-red-600 rounded mb-4 text-sm">{error}</div>}
        {msg && <div className="p-3 bg-emerald-100 text-emerald-600 rounded mb-4 text-sm">{msg}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div className="relative">
              <User className="absolute left-3 top-3 text-slate-400" size={20}/>
              <input type="text" placeholder="Full Name (e.g. Dr. Smith)" required className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none" onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-slate-400" size={20}/>
            <input type="text" placeholder="Username" required className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none" onChange={e => setFormData({...formData, username: e.target.value})} />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-slate-400" size={20}/>
            <input type="password" placeholder="Password" required className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none" onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>
          
          <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition">
            {isRegistering ? "Sign Up" : "Log In"}
          </button>
        </form>

        <p className="text-center mt-6 text-slate-500">
          {isRegistering ? "Already have an account?" : "Don't have an account?"}{" "}
          <button onClick={() => {setIsRegistering(!isRegistering); setError(''); setMsg('');}} className="text-indigo-600 font-bold hover:underline">
            {isRegistering ? "Log In" : "Register Here"}
          </button>
        </p>
      </div>
    </div>
  );
}
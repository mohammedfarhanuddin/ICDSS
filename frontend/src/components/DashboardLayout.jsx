import { LayoutDashboard, Activity, Heart, Settings, LogOut, Menu, Users } from 'lucide-react';
import { useState } from 'react';

export default function DashboardLayout({ children, activeTab, setActiveTab }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'assessment', label: 'New Assessment', icon: Activity },
    { id: 'history', label: 'History', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen text-slate-900 bg-slate-50">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white border-b border-slate-200 z-50 flex items-center justify-between p-4 shadow-sm">
        <div className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
          <Heart size={24} fill="currentColor" /> CardioCare
        </div>
        <button onClick={() => setIsMobileOpen(!isMobileOpen)} className="text-slate-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed md:static inset-y-0 left-0 w-64 bg-white border-r border-slate-200 transform ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out z-40 flex flex-col`}>
        <div className="p-6 hidden md:flex items-center gap-2 text-indigo-600 font-bold text-2xl">
          <Heart size={28} fill="currentColor" /> CardioCare
        </div>
        
        <nav className="flex-1 px-4 mt-8 md:mt-0 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id || (activeTab === 'result' && item.id === 'assessment');
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setIsMobileOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? 'bg-indigo-600 text-white font-bold shadow-md' : 'text-slate-600 hover:bg-slate-100 font-medium hover:text-slate-900'}`}
              >
                <Icon size={20} /> {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 font-medium hover:bg-red-50 hover:text-red-600 rounded-lg transition-all">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-6 md:p-10 pt-24 md:pt-10">
        {children}
      </main>
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  FileText, 
  Settings, 
  LogOut, 
  Layout, 
  Bell, 
  Search,
  MoreVertical,
  ChevronRight,
  Clock,
  Briefcase,
  Loader2,
  Trash2,
  Download
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { resumesApi, pdfApi, removeToken } from '../services/api';
import { motion } from 'framer-motion';
import DarkModeToggle from '../components/DarkModeToggle';

function Dashboard() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const data = await resumesApi.list();
      setResumes(data.resumes);
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleDeleteResume = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await resumesApi.delete(id);
      setResumes(resumes.filter(r => r.id !== id));
    } catch (err) {
      alert('Failed to delete resume');
    }
  };

  const handleDownload = async (id: string) => {
    try {
      await pdfApi.download(id);
    } catch (err) {
      alert('Failed to download PDF');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden lg:flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-200">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1 rounded-lg">
              <FileText className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">ResuMate AI</span>
          </Link>
        </div>
        
        <nav className="flex-grow p-4 space-y-1">
          <a href="#" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-600 rounded-xl font-semibold">
            <Layout className="w-5 h-5" />
            Dashboard
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors">
            <FileText className="w-5 h-5" />
            My Resumes
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors">
            <Briefcase className="w-5 h-5" />
            Applications
          </a>
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl transition-colors">
            <Settings className="w-5 h-5" />
            Settings
          </a>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 w-full rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow lg:ml-64">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-grow max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search resumes..." 
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <DarkModeToggle />
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-full transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs border border-indigo-200">
              {user?.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <div className="p-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-between items-end mb-8"
          >
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
              <p className="text-gray-500">Here's what's happening with your job applications.</p>
            </div>
            <Link 
              to="/builder"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create New Resume
            </Link>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {[
              { label: 'Total Resumes', value: resumes.length.toString(), trend: '+2 this month', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Applications Sent', value: '45', trend: '+12 this week', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Interview Rate', value: '24%', trend: '+5% from last month', icon: Clock, color: 'text-emerald-600', bg: 'bg-emerald-50' },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-gray-400">{stat.trend}</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Recent Activity */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Recent Resumes</h2>
              <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View All</button>
            </div>
            <div className="divide-y divide-gray-100">
              {isLoading ? (
                <div className="p-12 flex flex-col items-center justify-center text-gray-500">
                  <Loader2 className="w-8 h-8 animate-spin mb-2" />
                  <p>Loading resumes...</p>
                </div>
              ) : resumes.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <p className="mb-4">You haven't created any resumes yet.</p>
                  <Link to="/builder" className="text-indigo-600 font-bold hover:underline">Create your first resume</Link>
                </div>
              ) : (
                resumes.map((resume) => (
                  <div key={resume.id} className="p-6 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="bg-gray-100 p-3 rounded-xl group-hover:bg-white transition-colors">
                        <FileText className="w-6 h-6 text-gray-400" />
                      </div>
                      <div>
                        <Link to={`/builder/${resume.id}`} className="font-bold text-gray-900 hover:text-indigo-600 block">
                          {resume.title}
                        </Link>
                        <p className="text-sm text-gray-500">
                          Last updated: {new Date(resume.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => handleDownload(resume.id)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all"
                        title="Download PDF"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteResume(resume.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-white rounded-lg transition-all"
                        title="Delete Resume"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                      <Link 
                        to={`/builder/${resume.id}`}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

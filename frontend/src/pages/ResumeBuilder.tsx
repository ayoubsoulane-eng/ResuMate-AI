import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ChevronRight, 
  Plus, 
  Sparkles, 
  Save, 
  Download, 
  Eye, 
  MoreHorizontal,
  Briefcase,
  GraduationCap,
  Wrench,
  User,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Trash2,
  X,
  Layout,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { resumesApi, aiApi, pdfApi } from '../services/api';
import ResumePreview from '../components/ResumePreview';
import { motion, AnimatePresence } from 'framer-motion';

interface Experience {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string[];
}

interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface ResumeContent {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    title: string;
    summary: string;
    location: string;
  };
  experience: Experience[];
  education: Education[];
  skills: string[];
}

const initialContent: ResumeContent = {
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    title: '',
    summary: '',
    location: '',
  },
  experience: [],
  education: [],
  skills: [],
};

function ResumeBuilder() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [aiSidebarOpen, setAiSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(!!id);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState('New Resume');
  const [content, setContent] = useState<ResumeContent>(initialContent);
  const [jobDescription, setJobDescription] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState<string | null>(null);
  const [template, setTemplate] = useState<'modern' | 'professional' | 'minimalist' | 'executive' | 'creative' | 'academic' | 'tech' | 'simple' | 'bold' | 'elegant'>('modern');
  const [showPreview, setShowPreview] = useState(true);
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(0.75);

  useEffect(() => {
    if (id) {
      fetchResume();
    }
  }, [id]);

  const fetchResume = async () => {
    try {
      const data = await resumesApi.get(id!);
      setTitle(data.resume.title);
      setJobDescription(data.resume.job_description || '');
      const parsedContent = typeof data.resume.content === 'string' 
        ? JSON.parse(data.resume.content) 
        : data.resume.content;
      setContent(parsedContent);
    } catch (err) {
      console.error('Failed to fetch resume:', err);
      alert('Failed to load resume');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (id) {
        await resumesApi.update(id, { title, content, jobDescription });
      } else {
        const data = await resumesApi.create({ title, content, jobDescription });
        navigate(`/builder/${data.resume.id}`, { replace: true });
      }
    } catch (err) {
      alert('Failed to save resume');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePersonalUpdate = (field: keyof ResumeContent['personalInfo'], value: string) => {
    setContent({
      ...content,
      personalInfo: { ...content.personalInfo, [field]: value },
    });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Math.random().toString(36).substr(2, 9),
      company: '',
      title: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: [''],
    };
    setContent({ ...content, experience: [...content.experience, newExp] });
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    setContent({
      ...content,
      experience: content.experience.map(exp => 
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    });
  };

  const addExperienceBullet = (expId: string) => {
    setContent({
      ...content,
      experience: content.experience.map(exp => 
        exp.id === expId ? { ...exp, description: [...exp.description, ''] } : exp
      ),
    });
  };

  const updateExperienceBullet = (expId: string, index: number, value: string) => {
    setContent({
      ...content,
      experience: content.experience.map(exp => 
        exp.id === expId 
          ? { ...exp, description: exp.description.map((b, i) => i === index ? value : b) } 
          : exp
      ),
    });
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: Math.random().toString(36).substr(2, 9),
      school: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    setContent({ ...content, education: [...content.education, newEdu] });
  };

  const addSkill = (skill: string) => {
    if (skill && !content.skills.includes(skill)) {
      setContent({ ...content, skills: [...content.skills, skill] });
    }
  };

  const removeSkill = (skill: string) => {
    setContent({ ...content, skills: content.skills.filter(s => s !== skill) });
  };

  const generateSummary = async () => {
    setIsGenerating('summary');
    try {
      const data = await aiApi.generateResume(content, jobDescription);
      if (data.generatedContent?.personalInfo?.summary) {
        handlePersonalUpdate('summary', data.generatedContent.personalInfo.summary);
      }
    } catch (err) {
      alert('AI generation failed');
    } finally {
      setIsGenerating(null);
    }
  };

  const generateCoverLetter = async () => {
    if (!jobDescription) return alert('Please paste a job description first');
    setIsGenerating('cover-letter');
    try {
      const data = await aiApi.generateCoverLetter(content, jobDescription);
      setCoverLetter(data.coverLetter);
    } catch (err) {
      alert('Cover letter generation failed');
    } finally {
      setIsGenerating(null);
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription) return alert('Please paste a job description first');
    setIsAnalyzing(true);
    try {
      const data = await aiApi.analyze(content, jobDescription);
      setAiAnalysis(data.analysis);
    } catch (err) {
      alert('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = async () => {
    if (!id) {
      await handleSave();
    }
    try {
      await pdfApi.download(id || '');
    } catch (err) {
      alert('Failed to export PDF');
    }
  };

  const steps = [
    { id: 1, name: 'Personal Info', icon: User },
    { id: 2, name: 'Experience', icon: Briefcase },
    { id: 3, name: 'Education', icon: GraduationCap },
    { id: 4, name: 'Skills', icon: Wrench },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </Link>
          <div className="h-6 w-[1px] bg-gray-200"></div>
          <div className="flex flex-col">
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-sm font-bold text-gray-900 bg-transparent border-none focus:ring-0 p-0"
            />
            <span className="text-[10px] text-gray-500">Auto-save draft enabled</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowTemplateGallery(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-50 border border-indigo-100 rounded-xl transition-all shadow-sm"
          >
            <Layout className="w-4 h-4" />
            <span className="hidden sm:inline">Templates</span>
          </button>

          <button 
            onClick={() => setShowPreview(!showPreview)}
            className={`p-2.5 rounded-xl border transition-all ${
              showPreview ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-gray-200 text-gray-500'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>

          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-all disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </button>
          <button 
            onClick={handleExport}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </header>

      <div className="flex-grow flex overflow-hidden">
        {/* Step Navigation */}
        <aside className="w-20 lg:w-64 bg-white border-r border-gray-200 flex flex-col p-4 gap-2">
          {steps.map((step) => (
            <button
              key={step.id}
              onClick={() => setCurrentStep(step.id)}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                currentStep === step.id 
                  ? 'bg-indigo-50 text-indigo-600 shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <div className={`p-2 rounded-lg ${currentStep === step.id ? 'bg-white shadow-sm' : 'bg-gray-50'}`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className="hidden lg:block font-bold text-sm">{step.name}</span>
              {currentStep > step.id && <CheckCircle2 className="hidden lg:block w-4 h-4 ml-auto text-green-500" />}
            </button>
          ))}
          
          <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 hidden lg:block">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900 mb-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Resume Score
            </div>
            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 w-[75%]" />
            </div>
            <p className="text-[10px] text-gray-500 mt-2">Your resume is 75% complete. Add more skills to improve it.</p>
          </div>
        </aside>

        {/* Builder Area */}
        <main className={`flex-grow overflow-y-auto p-8 lg:p-12 transition-all duration-500 ${showPreview ? 'xl:max-w-xl' : 'max-w-6xl'}`}>
          <div className="max-w-2xl mx-auto">
            {currentStep === 1 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Personal Information</h2>
                  <p className="text-gray-500">How should recruiters contact you?</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-black">Full Name</label>
                    <input 
                      type="text" 
                      value={content.personalInfo.fullName}
                      onChange={(e) => handlePersonalUpdate('fullName', e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-black"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Professional Title</label>
                    <input 
                      type="text" 
                      value={content.personalInfo.title}
                      onChange={(e) => handlePersonalUpdate('title', e.target.value)}
                      placeholder="Senior Software Engineer"
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Email Address</label>
                    <input 
                      type="email" 
                      value={content.personalInfo.email}
                      onChange={(e) => handlePersonalUpdate('email', e.target.value)}
                      placeholder="john@example.com"
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Phone Number</label>
                    <input 
                      type="tel" 
                      value={content.personalInfo.phone}
                      onChange={(e) => handlePersonalUpdate('phone', e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Professional Summary</label>
                  <div className="relative">
                    <textarea 
                      rows={6}
                      value={content.personalInfo.summary}
                      onChange={(e) => handlePersonalUpdate('summary', e.target.value)}
                      placeholder="Write a brief overview of your professional background..."
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                    <button 
                      onClick={generateSummary}
                      disabled={isGenerating === 'summary'}
                      className="absolute bottom-4 right-4 flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-all border border-indigo-200 disabled:opacity-50"
                    >
                      {isGenerating === 'summary' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Generate with AI
                    </button>
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Work Experience</h2>
                    <p className="text-gray-500">List your most recent roles first.</p>
                  </div>
                  <button 
                    onClick={addExperience}
                    className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700"
                  >
                    <Plus className="w-5 h-5" />
                    Add Role
                  </button>
                </div>

                <div className="space-y-6">
                  {content.experience.map((exp) => (
                    <div key={exp.id} className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-6 relative group">
                      <button 
                        onClick={() => setContent({ ...content, experience: content.experience.filter(e => e.id !== exp.id) })}
                        className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700">Company</label>
                          <input 
                            type="text" 
                            value={exp.company}
                            onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-bold text-gray-700">Job Title</label>
                          <input 
                            type="text" 
                            value={exp.title}
                            onChange={(e) => updateExperience(exp.id, 'title', e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-sm font-bold text-gray-700">Achievements & Responsibilities</label>
                        <div className="space-y-3">
                          {exp.description.map((bullet, i) => (
                            <div key={i} className="flex gap-3 items-start group/bullet">
                              <div className="w-full relative">
                                <input 
                                  type="text" 
                                  value={bullet}
                                  onChange={(e) => updateExperienceBullet(exp.id, i, e.target.value)}
                                  className="w-full bg-gray-50/50 border border-transparent rounded-lg px-4 py-2 text-sm focus:bg-white focus:border-indigo-500 focus:outline-none transition-all pr-10"
                                />
                                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-indigo-500 opacity-0 group-hover/bullet:opacity-100 transition-all hover:bg-indigo-50 rounded-md">
                                  <Sparkles className="w-3 h-3" />
                                </button>
                              </div>
                              <button 
                                onClick={() => updateExperience(exp.id, 'description', exp.description.filter((_, idx) => idx !== i))}
                                className="mt-1.5 p-1 text-gray-300 hover:text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                          <button 
                            onClick={() => addExperienceBullet(exp.id)}
                            className="text-sm text-indigo-600 font-bold flex items-center gap-2 mt-4 hover:underline"
                          >
                            <Plus className="w-4 h-4" />
                            Add Bullet Point
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {content.experience.length === 0 && (
                    <div className="p-12 border-2 border-dashed border-gray-200 rounded-2xl text-center text-gray-500">
                      Click "Add Role" to start adding your work history.
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentStep === 3 && (
               <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className="flex justify-between items-end">
                   <div>
                     <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Education</h2>
                     <p className="text-gray-500">Add your degrees and certifications.</p>
                   </div>
                   <button 
                    onClick={addEducation}
                    className="flex items-center gap-2 text-indigo-600 font-bold hover:text-indigo-700"
                   >
                     <Plus className="w-5 h-5" />
                     Add Education
                   </button>
                 </div>
                 <div className="space-y-6">
                    {content.education.map((edu) => (
                      <div key={edu.id} className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-4 relative group">
                        <button 
                          onClick={() => setContent({ ...content, education: content.education.filter(e => e.id !== edu.id) })}
                          className="absolute top-6 right-6 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <input 
                            type="text" 
                            placeholder="School / University"
                            value={edu.school}
                            onChange={(e) => setContent({
                              ...content,
                              education: content.education.map(e => e.id === edu.id ? { ...e, school: e.target.value } : e)
                            })}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          />
                          <input 
                            type="text" 
                            placeholder="Degree (e.g. Bachelor of Science)"
                            value={edu.degree}
                            onChange={(e) => setContent({
                              ...content,
                              education: content.education.map(e => e.id === edu.id ? { ...e, degree: e.target.value } : e)
                            })}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          />
                        </div>
                      </div>
                    ))}
                 </div>
               </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Skills</h2>
                  <p className="text-gray-500">What are you best at?</p>
                </div>
                <div className="bg-white p-8 border border-gray-100 rounded-2xl shadow-sm">
                  <div className="flex flex-wrap gap-2 mb-6">
                    {content.skills.map(skill => (
                      <span key={skill} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg font-bold text-sm flex items-center gap-2">
                        {skill}
                        <button onClick={() => removeSkill(skill)}><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Add a skill (e.g. React, Python, Project Management)"
                      className="flex-grow bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addSkill((e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="mt-12 flex justify-between border-t border-gray-200 pt-8">
              <button 
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                className={`px-6 py-3 rounded-xl font-bold transition-all ${
                  currentStep === 1 ? 'invisible' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Back
              </button>
              <button 
                onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2"
              >
                {currentStep === 4 ? 'Finish Builder' : 'Next Step'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </main>

        {/* Live Preview Panel */}
        <AnimatePresence>
          {showPreview && (
            <motion.aside 
              initial={{ opacity: 0, x: 20, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 'auto' }}
              exit={{ opacity: 0, x: 20, width: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="flex-grow bg-slate-200/50 border-l border-gray-200 hidden lg:flex flex-col relative overflow-hidden"
            >
              <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-white">
                <button 
                  onClick={() => setPreviewZoom(Math.max(0.5, previewZoom - 0.1))}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Minimize2 className="w-4 h-4 text-gray-500" />
                </button>
                <span className="text-[10px] font-bold text-gray-400 w-12 text-center uppercase tracking-widest">{Math.round(previewZoom * 100)}%</span>
                <button 
                  onClick={() => setPreviewZoom(Math.min(1.2, previewZoom + 0.1))}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Maximize2 className="w-4 h-4 text-gray-500" />
                </button>
                <div className="h-4 w-[1px] bg-gray-200 mx-1"></div>
                <div className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] uppercase tracking-widest">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </div>
              </div>

              <div className="flex-grow overflow-auto p-12 flex justify-center bg-slate-300/20">
                <div 
                  style={{ transform: `scale(${previewZoom})` }}
                  className="origin-top transition-transform duration-300 h-fit"
                >
                  <div className="shadow-2xl shadow-slate-900/10 rounded-sm">
                    <ResumePreview data={content} template={template} />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* AI Assistant Sidebar */}
        {aiSidebarOpen && (
          <aside className="w-80 bg-white border-l border-gray-200 flex flex-col hidden xl:flex">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-indigo-50/30">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span className="font-extrabold text-gray-900">AI Assistant</span>
              </div>
              <button onClick={() => setAiSidebarOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {/* Analysis Results */}
              {aiAnalysis && (
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">ATS Analysis</h3>
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-emerald-900">Match Score</span>
                      <span className="text-lg font-black text-emerald-600">{aiAnalysis.score}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-emerald-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${aiAnalysis.score}%` }} />
                    </div>
                  </div>
                  
                  {aiAnalysis.missingKeywords?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold text-gray-400">Missing Keywords</p>
                      <div className="flex flex-wrap gap-1">
                        {aiAnalysis.missingKeywords.map((kw: string) => (
                          <span key={kw} className="px-2 py-1 bg-red-50 text-red-600 rounded text-[10px] font-bold">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tailoring Tool */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tailor for Job</h3>
                <div className="p-4 bg-gray-50 rounded-2xl border border-dashed border-gray-300 space-y-4">
                  <p className="text-[11px] text-gray-500 text-center italic">Paste job description here to optimize your resume for ATS</p>
                  <textarea 
                    rows={4}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="w-full py-2 bg-gray-900 text-white rounded-lg text-xs font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isAnalyzing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Scan & Optimize
                    </button>
                    <button 
                      onClick={generateCoverLetter}
                      disabled={isGenerating === 'cover-letter'}
                      className="w-full py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isGenerating === 'cover-letter' ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
                      Generate Cover Letter
                    </button>
                  </div>
                </div>
              </div>

              {/* Cover Letter Results */}
              {coverLetter && (
                <div className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Cover Letter</h3>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(coverLetter);
                        alert('Copied to clipboard');
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                    >
                      Copy Text
                    </button>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-2xl text-[11px] text-gray-600 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {coverLetter}
                  </div>
                  <button 
                    onClick={async () => {
                      if (!id) await handleSave();
                      try {
                        await pdfApi.downloadFull(id || '', coverLetter);
                      } catch (err) {
                        alert('Failed to export full application');
                      }
                    }}
                    className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                  >
                    <Download className="w-3 h-3" />
                    Export Full Application (PDF)
                  </button>
                </div>
              )}

              {/* Tips */}
              {!aiAnalysis && (
                 <div className="space-y-4">
                   <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex gap-3">
                     <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                     <div className="space-y-2">
                       <p className="text-xs font-bold text-amber-900">Pro Tip</p>
                       <p className="text-[11px] text-amber-700 leading-relaxed">
                         Use action verbs like "Developed", "Led", and "Optimized" to start your bullet points.
                       </p>
                     </div>
                   </div>
                 </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">ATS Compatible</p>
                  <p className="text-[10px] text-gray-500">Your format is recruiter-friendly</p>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
      <AnimatePresence>
        {showTemplateGallery && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[32px] w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <div>
                  <h2 className="text-2xl font-black text-gray-900">Template Gallery</h2>
                  <p className="text-gray-500 text-sm">Choose a professional layout for your resume</p>
                </div>
                <button 
                  onClick={() => setShowTemplateGallery(false)}
                  className="p-3 hover:bg-white rounded-2xl transition-all border border-transparent hover:border-gray-200"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>
              
              <div className="flex-grow overflow-y-auto p-8">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {(['modern', 'professional', 'minimalist', 'executive', 'creative', 'academic', 'tech', 'simple', 'bold', 'elegant'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setTemplate(t);
                        setShowTemplateGallery(false);
                      }}
                      className={`group relative flex flex-col gap-3 transition-all ${
                        template === t ? 'scale-100' : 'hover:scale-105'
                      }`}
                    >
                      <div className={`aspect-[3/4] rounded-2xl border-4 overflow-hidden transition-all shadow-sm ${
                        template === t ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-gray-100 group-hover:border-indigo-200'
                      }`}>
                        <div className="w-full h-full bg-gray-50 flex items-center justify-center">
                          <FileText className={`w-12 h-12 ${template === t ? 'text-indigo-600' : 'text-gray-300'}`} />
                        </div>
                        {template === t && (
                          <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center">
                            <div className="bg-white p-2 rounded-full shadow-lg">
                              <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                            </div>
                          </div>
                        )}
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-widest text-center ${
                        template === t ? 'text-indigo-600' : 'text-gray-500'
                      }`}>
                        {t}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-end">
                <button 
                  onClick={() => setShowTemplateGallery(false)}
                  className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-lg"
                >
                  Apply Template
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ResumeBuilder;

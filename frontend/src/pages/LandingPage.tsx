import React from 'react';
import { 
  CheckCircle, 
  FileText, 
  Zap, 
  Target, 
  Layout, 
  Users, 
  ArrowRight,
  Shield,
  Star,
  Gift,
  Share2,
  Loader2
} from 'lucide-react';

import { Link, useNavigate } from 'react-router-dom';
import { getToken, paymentsApi, publicApi } from '../services/api';
import DarkModeToggle from '../components/DarkModeToggle';

function LandingPage() {
  const navigate = useNavigate();
  const token = getToken();
  const [stats, setStats] = React.useState({ userCount: 5, resumeCount: 5, templateCount: 10 });

  const [email, setEmail] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  React.useEffect(() => {
    publicApi.getStats().then(setStats).catch(console.error);
  }, []);

  const handleLeadMagnet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    
    try {
      await publicApi.subscribeLead(email);
      publicApi.downloadGuide();
      setIsSubscribed(true);
    } catch (err) {
      console.error('Lead magnet error:', err);
      alert('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
      setEmail('');
    }
  };

  const handlePricingClick = async (planType: 'monthly' | 'pay_per_resume') => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const data = await paymentsApi.createCheckout(planType);
      if (data.session?.url) {
        window.location.href = data.session.url;
      }
    } catch (err) {
      console.error('Checkout error:', err);
      alert('Failed to start checkout process');
    }
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <FileText className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">ResuMate AI</span>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
              <a href="#features" className="hover:text-indigo-600 transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">How it Works</a>
              <a href="#pricing" className="hover:text-indigo-600 transition-colors">Pricing</a>
            </div>
            <div className="flex items-center gap-4">
              <DarkModeToggle />
              <Link to="/login" className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-4 py-2 transition-colors">
                Log in
              </Link>
              <Link to="/dashboard" className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all shadow-lg shadow-indigo-500/25">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero-bg.png" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white via-white/50 to-white"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
              <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
              The Future of Job Applications
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-8 leading-[1.1]">
              Land Your Dream Job with <span className="text-indigo-600">AI-Powered</span> Resumes
            </h1>
            <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
              ResuMate AI helps job seekers generate ATS-optimized resumes and tailored cover letters in seconds. Bridge the gap between your experience and job requirements.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/dashboard" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full text-lg font-bold transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 group">
                Build My Resume Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="w-full sm:w-auto bg-white hover:bg-gray-50 text-gray-900 border border-gray-200 px-8 py-4 rounded-full text-lg font-bold transition-all">
                View Examples
              </button>
            </div>
            <div className="mt-12 flex items-center justify-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-500" />
                No credit card required
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-500" />
                ATS-Compliant
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lead Magnet Section */}
      <section className="py-16 bg-indigo-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100 rounded-full blur-3xl -mr-32 -mt-32 opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-xl border border-indigo-100 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-4">
                <Gift className="w-3 h-3" />
                Free Resource
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-4">Master the ATS Algorithms</h2>
              <p className="text-lg text-gray-600 mb-0">Get our exclusive PDF guide: <span className="font-bold text-indigo-600">"Top 10 ATS Keywords for 2024"</span> and ensure your resume never gets filtered out again.</p>
            </div>
            <div className="w-full md:w-[400px]">
              {isSubscribed ? (
                <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl text-center animate-in zoom-in duration-500">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-emerald-900 mb-2">Check your inbox!</h3>
                  <p className="text-sm text-emerald-700">We've sent the guide to your email address.</p>
                </div>
              ) : (
                <form onSubmit={handleLeadMagnet} className="space-y-4">
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-6 py-4 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-900 shadow-sm"
                  />
                  <button 
                    disabled={isSubmitting}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl text-lg font-bold transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Get Free Guide'}
                  </button>
                  <p className="text-[10px] text-gray-400 text-center">We respect your privacy. Unsubscribe at any time.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats/Proof Section */}
      <section className="py-12 border-y border-gray-100 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Early Adopters', value: `${stats.userCount}+` },
              { label: 'Resumes Optimized', value: `${stats.resumeCount}+` },
              { label: 'ATS Templates', value: stats.templateCount.toString() },
              { label: 'Beta Feedback', value: 'Positive' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base font-bold text-indigo-600 tracking-wide uppercase mb-3">Features</h2>
            <p className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
              Everything you need to stand out
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                title: 'Recruiter-Ready Scan',
                description: 'Our AI ensures your resume passes through hiring filters (ATS) by using the right keywords and professional formatting.',
                icon: Target,
                color: 'bg-blue-500'
              },
              {
                title: 'Instant Tailoring',
                description: 'Automatically adapt your resume and cover letter for any specific job description with a single click.',
                icon: Zap,
                color: 'bg-purple-500'
              },
              {
                title: 'Smart Suggestions',
                description: 'Get real-time feedback and suggestions to improve your bullet points and experience descriptions.',
                icon: Star,
                color: 'bg-amber-500'
              },
              {
                title: 'Modern Templates',
                description: 'Choose from a variety of recruiter-approved, modern templates that look great on any screen.',
                icon: Layout,
                color: 'bg-emerald-500'
              },
              {
                title: 'Simple Dashboard',
                description: 'Keep track of all your job applications, resumes, and progress in one clean, easy-to-use interface.',
                icon: CheckCircle,
                color: 'bg-rose-500'
              },
              {
                title: 'Expert Resources',
                description: 'Access a library of career guides, interview tips, and professional advice from industry experts.',
                icon: Users,
                color: 'bg-indigo-500'
              }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-3xl border border-gray-100 hover:border-indigo-100 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all bg-white">
                <div className={`${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-white shadow-lg`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4 group-hover:text-indigo-600 transition-colors">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-base font-bold text-indigo-600 tracking-wide uppercase mb-3">Pricing</h2>
            <p className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-6">
              Simple, transparent pricing
            </p>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Invest in your career with our flexible plans designed for every stage of your job search.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Pay per Resume */}
            <div className="bg-white p-10 rounded-3xl border border-gray-200 shadow-sm flex flex-col">
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">One-off Resume</h3>
                <p className="text-gray-500">Perfect for a single application</p>
              </div>
              <div className="mb-8">
                <span className="text-5xl font-extrabold text-gray-900">$5</span>
                <span className="text-gray-500">/resume</span>
              </div>
              <ul className="space-y-4 mb-10 flex-grow">
                {[
                  '1 AI-generated Resume',
                  '1 Tailored Cover Letter',
                  'ATS Optimization',
                  'High-quality PDF export',
                  '7 days of access'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="w-5 h-5 text-indigo-500" />
                    {item}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => handlePricingClick('pay_per_resume')}
                className="w-full py-4 px-6 rounded-2xl border border-gray-200 font-bold text-gray-900 hover:bg-gray-50 transition-colors"
              >
                Choose Plan
              </button>
            </div>

            {/* Monthly Subscription */}
            <div className="bg-white p-10 rounded-3xl border-2 border-indigo-500 shadow-xl relative flex flex-col overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white px-4 py-1 text-xs font-bold uppercase tracking-widest rounded-bl-xl">
                Most Popular
              </div>
              <div className="mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Unlimited Access</h3>
                <p className="text-gray-500">For the serious job hunter</p>
              </div>
              <div className="mb-8">
                <span className="text-5xl font-extrabold text-gray-900">$15</span>
                <span className="text-gray-500">/month</span>
              </div>
              <ul className="space-y-4 mb-10 flex-grow">
                {[
                  'Unlimited Resumes',
                  'Unlimited Cover Letters',
                  'Advanced ATS Optimization',
                  'Application Dashboard',
                  'Interview Prep Guides',
                  'Priority Support',
                  'Cancel Anytime'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-600">
                    <CheckCircle className="w-5 h-5 text-indigo-500" />
                    {item}
                  </li>
                ))}
              </ul>
              <button 
                onClick={() => handlePricingClick('monthly')}
                className="w-full py-4 px-6 rounded-2xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25"
              >
                Get Started Unlimited
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-indigo-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-400 rounded-full blur-[120px]"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center text-white">
            <h2 className="text-4xl font-extrabold mb-8 tracking-tight">Ready to land your next role?</h2>
            <p className="text-xl text-indigo-100 mb-10 leading-relaxed">
              Join our growing community of job seekers using AI to accelerate their career search.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link to="/dashboard" className="w-full sm:w-auto bg-white text-indigo-900 px-10 py-4 rounded-full text-lg font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-2">
                Start For Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-4">
                <div className="text-sm text-indigo-200">
                  <div className="flex items-center gap-1">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    <span className="font-bold text-white uppercase tracking-widest text-[10px] ml-2 px-2 py-0.5 border border-indigo-400 rounded-full">Beta Phase</span>
                  </div>
                  <span>Join our early access program</span>
                </div>
              </div>
            </div>
            
            <div className="mt-20 p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <p className="text-indigo-200 font-medium mb-4 uppercase tracking-[0.2em] text-xs">Success Stories</p>
              <h3 className="text-2xl font-bold mb-6">Real Results Coming Soon</h3>
              <p className="text-indigo-100/60 max-w-xl mx-auto text-sm leading-relaxed">
                We are currently in beta and collecting success stories from our early users. 
                Want to be featured? Share your feedback after landing your first interview!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1 rounded-lg">
                <FileText className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-gray-900">ResuMate AI</span>
            </div>
            <div className="flex gap-8 text-sm font-medium text-gray-500">
              <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Contact Support</a>
            </div>
            <p className="text-sm text-gray-400">
              © 2024 ResuMate AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;

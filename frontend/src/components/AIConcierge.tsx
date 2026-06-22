import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, User, Zap, Target, Layout, HelpCircle, Shield, Award } from 'lucide-react';
import { tutorialApi } from '../services/api';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const AIConcierge: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getPageContext = () => {
    if (location.pathname === '/') return 'Landing Page';
    if (location.pathname === '/dashboard') return 'Dashboard';
    if (location.pathname.startsWith('/builder')) return 'Resume Builder';
    if (location.pathname === '/login') return 'Login Page';
    if (location.pathname === '/register') return 'Registration Page';
    return 'ResuMate AI';
  };

  const currentStep = getPageContext();

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { 
          role: 'assistant', 
          content: `Welcome to ResuMate AI. I am your Global Concierge. I see you're exploring our ${currentStep}. How may I assist you in elevating your professional presence today?` 
        }
      ]);
    }
  }, [currentStep, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent, overrideText?: string) => {
    e?.preventDefault();
    const userMessage = overrideText || inputValue.trim();
    if (!userMessage || isTyping) return;

    if (!overrideText) setInputValue('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsTyping(true);

    try {
      // Use personality: 'global-concierge' to trigger the new backend personality
      const data = await tutorialApi.chat(userMessage, { 
        currentStep, 
        personality: 'global-concierge' 
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "My apologies, but I'm experiencing a brief connection issue. Please try again in a moment." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { label: 'Platform Tour', icon: HelpCircle, action: () => handleSend(undefined, "Can you give me a tour of the platform?") },
    { label: 'Premium Benefits', icon: Award, action: () => handleSend(undefined, "What are the benefits of a premium subscription?") },
    { label: 'ATS Optimization', icon: Shield, action: () => handleSend(undefined, "How does your ATS optimization work?") },
    { label: 'Resume Builder', icon: Layout, action: () => navigate('/builder') },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      <div className="pointer-events-auto">
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="mb-4 w-80 md:w-96 h-[550px] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <div className="flex items-center gap-3 relative z-10">
                  <div className="p-2 bg-indigo-600 rounded-xl shadow-inner">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm tracking-tight">Global Concierge</h3>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">Premium Assistance</p>
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-indigo-600'}`}>
                        {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      </div>
                      <div className={`p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-white border border-slate-200 text-indigo-600 shadow-sm flex items-center justify-center">
                        <Sparkles className="w-4 h-4 animate-pulse" />
                      </div>
                      <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex gap-1 items-center shadow-sm">
                        <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions */}
              <div className="px-4 py-4 bg-white border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-3 px-1">How can I help?</p>
                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action, i) => (
                    <button
                      key={i}
                      onClick={action.action}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 text-slate-700 text-[10px] font-bold hover:bg-indigo-50 hover:text-indigo-700 transition-all border border-slate-100 shadow-sm"
                    >
                      <action.icon className="w-3 h-3" />
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Inquire about our services..."
                  className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="p-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 disabled:opacity-50 disabled:hover:bg-slate-900 transition-all shadow-lg"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Button */}
        <div className="flex items-center gap-4">
          {!isOpen && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-slate-800 flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <p className="text-[11px] font-bold uppercase tracking-wider">Global Concierge</p>
            </motion.div>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 ${
              isOpen ? 'bg-white text-slate-500 border border-slate-100' : 'bg-slate-900 text-white'
            }`}
          >
            {isOpen ? <X className="w-6 h-6" /> : (
              <div className="relative">
                <MessageCircle className="w-6 h-6 text-white" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-500 border-2 border-slate-900 rounded-full" />
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIConcierge;

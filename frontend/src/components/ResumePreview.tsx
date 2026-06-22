import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    title: string;
    summary: string;
    location: string;
  };
  experience: Array<{
    id: string;
    company: string;
    title: string;
    location: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string[];
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    field: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  skills: string[];
}

interface ResumePreviewProps {
  data: ResumeData;
  template: 'modern' | 'professional' | 'minimalist' | 'executive' | 'creative' | 'academic' | 'tech' | 'simple' | 'bold' | 'elegant';
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ data, template }) => {
  const { personalInfo, experience, education, skills } = data;

  const containerVariants = {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, scale: 0.98, transition: { duration: 0.3 } }
  };

  const itemVariants = {
    initial: { opacity: 0, y: 5 },
    animate: { opacity: 1, y: 0 },
  };

  const renderModern = () => (
    <div className="flex flex-col md:flex-row gap-8 min-h-[1056px] bg-white p-12 text-slate-800">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-50 p-6 rounded-xl flex flex-col gap-8 h-fit">
        <section>
          <h3 className="text-xs uppercase tracking-widest text-indigo-600 font-bold mb-4 border-b border-indigo-100 pb-2">Contact</h3>
          <div className="space-y-2 text-sm text-slate-600">
            {personalInfo.email && <p className="truncate">{personalInfo.email}</p>}
            {personalInfo.phone && <p>{personalInfo.phone}</p>}
            {personalInfo.location && <p>{personalInfo.location}</p>}
          </div>
        </section>

        <section>
          <h3 className="text-xs uppercase tracking-widest text-indigo-600 font-bold mb-4 border-b border-indigo-100 pb-2">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span key={i} className="px-2 py-1 bg-indigo-100/50 text-indigo-700 rounded text-[10px] font-medium">
                {skill}
              </span>
            ))}
          </div>
        </section>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-8">
        <header className="border-b-2 border-indigo-600 pb-4">
          <h1 className="text-4xl font-bold text-slate-900 leading-tight">{personalInfo.fullName || 'Your Name'}</h1>
          <p className="text-xl text-slate-500 font-medium">{personalInfo.title}</p>
        </header>

        {personalInfo.summary && (
          <section>
            <p className="text-sm leading-relaxed text-slate-600 italic">
              {personalInfo.summary}
            </p>
          </section>
        )}

        <section>
          <h2 className="text-sm uppercase tracking-widest text-indigo-600 font-bold mb-4 border-b border-indigo-100 pb-2">Experience</h2>
          <div className="space-y-6">
            {experience.map((exp, i) => (
              <motion.div 
                key={exp.id || i} 
                variants={itemVariants}
                initial="initial"
                animate="animate"
                className="space-y-2"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-900">{exp.title}</h4>
                    <p className="text-sm text-indigo-600 font-medium">{exp.company} {exp.location && `• ${exp.location}`}</p>
                  </div>
                  <span className="text-xs text-slate-400 font-medium bg-slate-100 px-2 py-1 rounded">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                <ul className="list-disc list-outside ml-4 space-y-1">
                  {exp.description.map((bullet, j) => (
                    <li key={j} className="text-xs text-slate-600 leading-relaxed">{bullet}</li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm uppercase tracking-widest text-indigo-600 font-bold mb-4 border-b border-indigo-100 pb-2">Education</h2>
          <div className="space-y-4">
            {education.map((edu, i) => (
              <div key={edu.id || i} className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{edu.degree} {edu.field && `in ${edu.field}`}</h4>
                  <p className="text-xs text-slate-500">{edu.school}</p>
                </div>
                <span className="text-xs text-slate-400">{edu.startDate} - {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );

  const renderProfessional = () => (
    <div className="flex flex-col gap-6 min-h-[1056px] bg-white p-16 text-slate-800 font-serif">
      <header className="text-center space-y-3 border-b-2 border-slate-900 pb-6">
        <h1 className="text-4xl font-bold uppercase tracking-tight text-slate-900">{personalInfo.fullName || 'Your Name'}</h1>
        <div className="flex justify-center gap-4 text-xs font-medium text-slate-600">
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span>{personalInfo.location}</span>
        </div>
      </header>

      {personalInfo.summary && (
        <section>
          <p className="text-sm leading-relaxed text-slate-700 text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      <section>
        <h2 className="text-sm uppercase tracking-[0.2em] font-bold border-b border-slate-200 pb-1 mb-4">Professional Experience</h2>
        <div className="space-y-6">
          {experience.map((exp, i) => (
            <div key={exp.id || i} className="space-y-2">
              <div className="flex justify-between items-baseline">
                <h4 className="font-bold text-slate-900 text-base">{exp.company}</h4>
                <span className="text-xs font-bold text-slate-600">{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <div className="flex justify-between items-baseline italic text-sm text-slate-700">
                <span>{exp.title}</span>
                <span>{exp.location}</span>
              </div>
              <ul className="list-disc list-outside ml-5 space-y-1">
                {exp.description.map((bullet, j) => (
                  <li key={j} className="text-xs text-slate-700 leading-relaxed">{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm uppercase tracking-[0.2em] font-bold border-b border-slate-200 pb-1 mb-4">Education</h2>
        <div className="space-y-4">
          {education.map((edu, i) => (
            <div key={edu.id || i} className="flex justify-between items-baseline">
              <div>
                <span className="font-bold text-sm text-slate-900">{edu.school}</span>
                <span className="text-sm text-slate-700">, {edu.degree}</span>
              </div>
              <span className="text-xs font-bold text-slate-600">{edu.startDate} - {edu.endDate}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-sm uppercase tracking-[0.2em] font-bold border-b border-slate-200 pb-1 mb-4">Skills</h2>
        <p className="text-xs text-slate-700 leading-relaxed">
          <span className="font-bold">Core Competencies:</span> {skills.join(', ')}
        </p>
      </section>
    </div>
  );

  const renderMinimalist = () => (
    <div className="flex flex-col gap-8 min-h-[1056px] bg-white p-16 text-slate-800 font-sans">
      <header className="space-y-2">
        <h1 className="text-3xl font-light text-slate-900 tracking-tight">{personalInfo.fullName || 'Your Name'}</h1>
        <p className="text-sm text-slate-400 uppercase tracking-[0.2em] font-medium">{personalInfo.title}</p>
        <div className="flex gap-4 text-[10px] text-slate-400 uppercase tracking-widest font-medium pt-2">
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span>{personalInfo.location}</span>
        </div>
      </header>

      {personalInfo.summary && (
        <section className="border-l-2 border-slate-100 pl-6 py-2">
          <p className="text-sm leading-relaxed text-slate-500">
            {personalInfo.summary}
          </p>
        </section>
      )}

      <div className="grid grid-cols-12 gap-12">
        <div className="col-span-8 space-y-10">
          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-slate-400 mb-6">Experience</h2>
            <div className="space-y-8">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="space-y-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 text-sm">{exp.title}</h4>
                    <p className="text-xs text-slate-400">{exp.company} • {exp.startDate} - {exp.current ? 'Present' : exp.endDate}</p>
                  </div>
                  <ul className="space-y-2">
                    {exp.description.map((bullet, j) => (
                      <li key={j} className="text-xs text-slate-500 leading-relaxed flex gap-2">
                        <span className="text-slate-200">•</span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-4 space-y-10">
          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-slate-400 mb-6">Education</h2>
            <div className="space-y-6">
              {education.map((edu, i) => (
                <div key={edu.id || i} className="space-y-1">
                  <h4 className="font-bold text-slate-900 text-sm">{edu.degree}</h4>
                  <p className="text-xs text-slate-500">{edu.school}</p>
                  <p className="text-[10px] text-slate-300 font-medium">{edu.startDate} - {edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-slate-400 mb-6">Expertise</h2>
            <div className="flex flex-col gap-2">
              {skills.map((skill, i) => (
                <span key={i} className="text-xs text-slate-600 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const renderExecutive = () => (
    <div className="flex flex-col min-h-[1056px] bg-white text-slate-900 font-serif">
      <div className="bg-slate-50 border-b border-slate-200 p-16 text-center space-y-4">
        <h1 className="text-5xl font-black uppercase tracking-tighter text-slate-900">{personalInfo.fullName || 'Your Name'}</h1>
        <p className="text-xl text-slate-500 font-medium tracking-widest uppercase">{personalInfo.title}</p>
        <div className="flex justify-center gap-6 text-xs font-bold text-slate-400">
          <span>{personalInfo.email}</span>
          <span className="w-1 h-1 bg-slate-200 rounded-full my-auto" />
          <span>{personalInfo.phone}</span>
          <span className="w-1 h-1 bg-slate-200 rounded-full my-auto" />
          <span>{personalInfo.location}</span>
        </div>
      </div>

      <div className="p-16 grid grid-cols-12 gap-16">
        <div className="col-span-12 space-y-12">
          {personalInfo.summary && (
            <section>
              <h2 className="text-xs uppercase tracking-[0.3em] font-black text-slate-400 mb-6 pb-2 border-b-2 border-slate-100">Executive Profile</h2>
              <p className="text-base leading-relaxed text-slate-700">
                {personalInfo.summary}
              </p>
            </section>
          )}

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] font-black text-slate-400 mb-8 pb-2 border-b-2 border-slate-100">Professional Experience</h2>
            <div className="space-y-10">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <h4 className="font-black text-slate-900 text-xl">{exp.title}</h4>
                      <p className="text-lg text-slate-500 font-bold">{exp.company}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">{exp.startDate} — {exp.current ? 'Present' : exp.endDate}</p>
                      <p className="text-xs text-slate-400 font-bold uppercase">{exp.location}</p>
                    </div>
                  </div>
                  <ul className="grid grid-cols-1 gap-3">
                    {exp.description.map((bullet, j) => (
                      <li key={j} className="text-sm text-slate-700 leading-relaxed flex gap-3">
                        <div className="w-1.5 h-1.5 bg-slate-900 rounded-full mt-1.5 shrink-0" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-16">
            <section>
              <h2 className="text-xs uppercase tracking-[0.3em] font-black text-slate-400 mb-6 pb-2 border-b-2 border-slate-100">Education</h2>
              <div className="space-y-6">
                {education.map((edu, i) => (
                  <div key={edu.id || i} className="space-y-1">
                    <h4 className="font-black text-slate-900 text-sm">{edu.degree}</h4>
                    <p className="text-sm text-slate-600 font-bold">{edu.school}</p>
                    <p className="text-xs text-slate-400 font-medium">{edu.startDate} - {edu.endDate}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xs uppercase tracking-[0.3em] font-black text-slate-400 mb-6 pb-2 border-b-2 border-slate-100">Core Expertise</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                {skills.map((skill, i) => (
                  <span key={i} className="text-sm text-slate-700 font-bold border-l-2 border-slate-900 pl-3">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCreative = () => (
    <div className="flex flex-col min-h-[1056px] bg-white text-slate-800 font-sans">
      <div className="h-6 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
      
      <div className="p-16 flex flex-col md:flex-row gap-16">
        <aside className="w-full md:w-80 flex flex-col gap-12">
          <div className="space-y-4">
            <div className="w-32 h-32 bg-slate-100 rounded-[40px] flex items-center justify-center text-4xl font-black text-slate-300">
              {personalInfo.fullName?.[0] || 'Y'}
            </div>
            <h1 className="text-4xl font-black text-slate-900 leading-none">{personalInfo.fullName || 'Your Name'}</h1>
            <p className="text-xl font-bold text-indigo-600">{personalInfo.title}</p>
          </div>

          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Contact</h3>
            <div className="space-y-3 text-sm font-bold">
              <p className="flex items-center gap-3 text-slate-600">
                <span className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">@</span>
                {personalInfo.email}
              </p>
              <p className="flex items-center gap-3 text-slate-600">
                <span className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">#</span>
                {personalInfo.phone}
              </p>
              <p className="flex items-center gap-3 text-slate-600">
                <span className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">L</span>
                {personalInfo.location}
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <span key={i} className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-wider">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </aside>

        <main className="flex-1 space-y-12">
          {personalInfo.summary && (
            <section className="bg-indigo-50 p-8 rounded-[32px] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-16 -mt-16" />
              <p className="text-lg font-bold text-indigo-900 leading-relaxed relative z-10">
                {personalInfo.summary}
              </p>
            </section>
          )}

          <section className="space-y-8">
            <h2 className="text-3xl font-black text-slate-900 flex items-center gap-4">
              Experience
              <div className="flex-grow h-1 bg-slate-100 rounded-full" />
            </h2>
            <div className="space-y-10">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="relative pl-8">
                  <div className="absolute left-0 top-2 bottom-0 w-1 bg-slate-100 rounded-full">
                    <div className="absolute top-0 -left-1.5 w-4 h-4 bg-white border-4 border-indigo-500 rounded-full" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-black text-slate-900 text-xl">{exp.title}</h4>
                        <p className="text-indigo-600 font-bold">{exp.company}</p>
                      </div>
                      <span className="px-3 py-1 bg-slate-50 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-widest h-fit">
                        {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {exp.description.map((bullet, j) => (
                        <li key={j} className="text-sm text-slate-600 font-medium leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-3xl font-black text-slate-900 flex items-center gap-4">
              Education
              <div className="flex-grow h-1 bg-slate-100 rounded-full" />
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {education.map((edu, i) => (
                <div key={edu.id || i} className="p-6 border-2 border-slate-50 rounded-2xl space-y-2">
                  <h4 className="font-black text-slate-900 text-sm">{edu.degree}</h4>
                  <p className="text-sm text-slate-500 font-bold">{edu.school}</p>
                  <p className="text-xs text-indigo-400 font-black uppercase tracking-widest">{edu.startDate} - {edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );

  const renderAcademic = () => (
    <div className="flex flex-col gap-10 min-h-[1056px] bg-white p-20 text-slate-900 font-serif border-[12px] border-slate-50">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-light tracking-widest uppercase border-b border-slate-200 pb-4">{personalInfo.fullName || 'Your Name'}</h1>
        <div className="flex justify-center gap-8 text-xs italic text-slate-500">
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span>{personalInfo.location}</span>
        </div>
      </header>

      <section className="space-y-6">
        <h2 className="text-lg font-bold border-b-2 border-slate-900 w-fit pr-12">Education</h2>
        <div className="space-y-8">
          {education.map((edu, i) => (
            <div key={edu.id || i} className="space-y-2">
              <div className="flex justify-between items-baseline">
                <h4 className="font-bold text-base italic">{edu.school}</h4>
                <span className="text-sm">{edu.startDate} - {edu.endDate}</span>
              </div>
              <p className="text-sm font-medium">{edu.degree} {edu.field && `in ${edu.field}`}</p>
              {edu.description && <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-lg font-bold border-b-2 border-slate-900 w-fit pr-12">Research & Experience</h2>
        <div className="space-y-8">
          {experience.map((exp, i) => (
            <div key={exp.id || i} className="space-y-3">
              <div className="flex justify-between items-baseline">
                <h4 className="font-bold text-base">{exp.title}</h4>
                <span className="text-sm">{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <p className="text-sm italic text-slate-700">{exp.company}, {exp.location}</p>
              <ul className="list-disc list-outside ml-5 space-y-2">
                {exp.description.map((bullet, j) => (
                  <li key={j} className="text-xs text-slate-700 leading-relaxed">{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold border-b-2 border-slate-900 w-fit pr-12">Skills & Expertise</h2>
        <div className="grid grid-cols-2 gap-x-12 gap-y-2">
          {skills.map((skill, i) => (
            <div key={i} className="text-xs flex items-center gap-3">
              <div className="w-1 h-1 bg-slate-400 rounded-full" />
              {skill}
            </div>
          ))}
        </div>
      </section>
    </div>
  );

  const renderTech = () => (
    <div className="flex flex-col min-h-[1056px] bg-slate-900 text-emerald-500 font-mono p-12">
      <header className="border-2 border-emerald-500/30 p-8 mb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 text-[10px] text-emerald-500/20">SYSTEM_v2.0</div>
        <h1 className="text-4xl font-bold mb-2">/usr/bin/{personalInfo.fullName?.toLowerCase().replace(/\s/g, '_') || 'user'}</h1>
        <p className="text-emerald-500/70 mb-4">&gt; {personalInfo.title}</p>
        <div className="flex flex-wrap gap-6 text-xs">
          <span>EMAIL: {personalInfo.email}</span>
          <span>TEL: {personalInfo.phone}</span>
          <span>LOC: {personalInfo.location}</span>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-10">
        <div className="col-span-12 lg:col-span-8 space-y-10">
          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-4 text-white">
              <span className="text-emerald-500">$</span> cat experience.log
            </h2>
            <div className="space-y-8">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="border-l-2 border-emerald-500/20 pl-6 space-y-2">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-white uppercase">{exp.title} @ {exp.company}</h4>
                    <span className="text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-500">{exp.startDate} - {exp.current ? 'NOW' : exp.endDate}</span>
                  </div>
                  <ul className="space-y-1">
                    {exp.description.map((bullet, j) => (
                      <li key={j} className="text-xs text-emerald-500/80 leading-relaxed flex gap-2">
                        <span>-</span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-6 flex items-center gap-4 text-white">
              <span className="text-emerald-500">$</span> ls /education
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {education.map((edu, i) => (
                <div key={edu.id || i} className="p-4 bg-emerald-500/5 rounded border border-emerald-500/10">
                  <h4 className="font-bold text-white text-xs">{edu.school}</h4>
                  <p className="text-[10px] text-emerald-500/60 uppercase">{edu.degree}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <section className="sticky top-12 bg-emerald-500/5 p-6 border border-emerald-500/10 rounded-xl">
            <h2 className="text-lg font-bold mb-6 text-white">TECHNICAL_STACK</h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, i) => (
                <span key={i} className="px-2 py-1 border border-emerald-500/30 rounded text-[10px] hover:bg-emerald-500 hover:text-slate-900 transition-colors cursor-default">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const renderSimple = () => (
    <div className="flex flex-col gap-8 min-h-[1056px] bg-white p-12 text-gray-800 font-sans max-w-[800px] mx-auto">
      <header className="border-b border-gray-100 pb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{personalInfo.fullName}</h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          <span>{personalInfo.email}</span>
          <span>•</span>
          <span>{personalInfo.phone}</span>
          <span>•</span>
          <span>{personalInfo.location}</span>
        </div>
      </header>

      {personalInfo.summary && (
        <section className="text-sm leading-relaxed text-gray-600">
          {personalInfo.summary}
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-800 pb-1">Experience</h2>
        <div className="space-y-6">
          {experience.map((exp, i) => (
            <div key={exp.id || i} className="space-y-2">
              <div className="flex justify-between font-bold text-sm">
                <span>{exp.title}, {exp.company}</span>
                <span className="font-normal text-gray-500">{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</span>
              </div>
              <ul className="list-disc list-outside ml-4 space-y-1">
                {exp.description.map((bullet, j) => (
                  <li key={j} className="text-xs text-gray-600 leading-relaxed">{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-800 pb-1">Education</h2>
        <div className="space-y-4">
          {education.map((edu, i) => (
            <div key={edu.id || i} className="flex justify-between text-sm">
              <span className="font-bold">{edu.degree}, {edu.school}</span>
              <span className="text-gray-500">{edu.endDate}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 border-b border-gray-800 pb-1">Skills</h2>
        <p className="text-xs text-gray-600 leading-relaxed">{skills.join(', ')}</p>
      </section>
    </div>
  );

  const renderBold = () => (
    <div className="flex flex-col min-h-[1056px] bg-white text-black font-black p-0">
      <div className="bg-black text-white p-20 space-y-6">
        <h1 className="text-7xl uppercase leading-none tracking-tighter">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <p className="text-3xl uppercase text-yellow-400">{personalInfo.title}</p>
        <div className="flex flex-wrap gap-8 text-sm pt-4">
          <span className="border-b-4 border-yellow-400 pb-1">{personalInfo.email}</span>
          <span className="border-b-4 border-yellow-400 pb-1">{personalInfo.phone}</span>
          <span className="border-b-4 border-yellow-400 pb-1">{personalInfo.location}</span>
        </div>
      </div>

      <div className="p-20 grid grid-cols-12 gap-20">
        <div className="col-span-8 space-y-16">
          <section className="space-y-8">
            <h2 className="text-4xl uppercase border-b-8 border-black pb-2">Experience</h2>
            <div className="space-y-12">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="space-y-4">
                  <div className="flex justify-between items-start">
                    <h4 className="text-2xl uppercase leading-tight">{exp.title} @ {exp.company}</h4>
                    <span className="text-sm bg-yellow-400 px-3 py-1 mt-1">{exp.startDate} - {exp.endDate}</span>
                  </div>
                  <ul className="space-y-3">
                    {exp.description.map((bullet, j) => (
                      <li key={j} className="text-base leading-snug flex gap-4">
                        <div className="w-3 h-3 bg-black mt-2 shrink-0" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-4 space-y-16">
          <section className="space-y-8">
            <h2 className="text-4xl uppercase border-b-8 border-black pb-2">Expertise</h2>
            <div className="flex flex-col gap-4">
              {skills.map((skill, i) => (
                <span key={i} className="text-xl uppercase bg-black text-white p-2 text-center">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-8">
            <h2 className="text-4xl uppercase border-b-8 border-black pb-2">Education</h2>
            <div className="space-y-6">
              {education.map((edu, i) => (
                <div key={edu.id || i} className="space-y-1">
                  <h4 className="text-lg uppercase">{edu.degree}</h4>
                  <p className="text-base">{edu.school}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const renderElegant = () => (
    <div className="flex flex-col min-h-[1056px] bg-[#fdfbf7] p-20 text-stone-800 font-serif">
      <header className="text-center space-y-6 border-b border-stone-200 pb-12">
        <h1 className="text-5xl font-light text-stone-900 tracking-widest uppercase">{personalInfo.fullName}</h1>
        <p className="text-lg text-stone-400 italic tracking-[0.3em] uppercase">{personalInfo.title}</p>
        <div className="flex justify-center gap-10 text-[11px] font-medium tracking-[0.2em] text-stone-500 uppercase">
          <span>{personalInfo.email}</span>
          <span>{personalInfo.phone}</span>
          <span>{personalInfo.location}</span>
        </div>
      </header>

      <div className="py-16 grid grid-cols-12 gap-20">
        <div className="col-span-4 space-y-16 border-r border-stone-100 pr-12">
          {personalInfo.summary && (
            <section className="space-y-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-stone-300">About</h2>
              <p className="text-sm leading-relaxed text-stone-600 text-justify italic">
                {personalInfo.summary}
              </p>
            </section>
          )}

          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-stone-300">Expertise</h2>
            <div className="flex flex-col gap-3">
              {skills.map((skill, i) => (
                <span key={i} className="text-xs tracking-wide text-stone-700 border-b border-stone-50 pb-1">
                  {skill}
                </span>
              ))}
            </div>
          </section>
          
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-stone-300">Education</h2>
            <div className="space-y-6">
              {education.map((edu, i) => (
                <div key={edu.id || i} className="space-y-1">
                  <h4 className="text-sm font-bold text-stone-900">{edu.degree}</h4>
                  <p className="text-[11px] text-stone-500 uppercase tracking-widest">{edu.school}</p>
                  <p className="text-[10px] text-stone-400">{edu.endDate}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="col-span-8 space-y-16">
          <section className="space-y-10">
            <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-stone-300">Experience</h2>
            <div className="space-y-12">
              {experience.map((exp, i) => (
                <div key={exp.id || i} className="space-y-4">
                  <div className="flex justify-between items-baseline border-b border-stone-50 pb-2">
                    <h4 className="text-lg font-bold text-stone-900">{exp.company}</h4>
                    <span className="text-[10px] font-medium tracking-widest text-stone-400 uppercase">{exp.startDate} — {exp.endDate}</span>
                  </div>
                  <p className="text-sm font-bold text-stone-600 italic">{exp.title}</p>
                  <ul className="space-y-3">
                    {exp.description.map((bullet, j) => (
                      <li key={j} className="text-xs text-stone-600 leading-relaxed pl-4 relative">
                        <div className="absolute left-0 top-2 w-1.5 h-[1px] bg-stone-300" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      key={template}
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="w-full h-full overflow-y-auto"
    >
      <div className="max-w-[8.5in] mx-auto origin-top transition-transform duration-500">
        {template === 'modern' && renderModern()}
        {template === 'professional' && renderProfessional()}
        {template === 'minimalist' && renderMinimalist()}
        {template === 'executive' && renderExecutive()}
        {template === 'creative' && renderCreative()}
        {template === 'academic' && renderAcademic()}
        {template === 'tech' && renderTech()}
        {template === 'simple' && renderSimple()}
        {template === 'bold' && renderBold()}
        {template === 'elegant' && renderElegant()}
      </div>
    </motion.div>
  );
};

export default ResumePreview;

const API_BASE_URL = '/api';

/**
 * Get the authentication token from localStorage.
 */
export const getToken = () => localStorage.getItem('token');

/**
 * Set the authentication token in localStorage.
 */
export const setToken = (token: string) => localStorage.setItem('token', token);

/**
 * Remove the authentication token from localStorage.
 */
export const removeToken = () => localStorage.removeItem('token');

/**
 * Helper to make authenticated fetch requests.
 */
async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

/**
 * Normalize resume content from various possible formats to the frontend's expected format.
 */
function normalizeResumeContent(ai: any, fallback: any = {}) {
  // If it's already in the frontend format, return it
  if (ai.personalInfo && ai.experience && ai.skills) {
    return ai;
  }

  // Otherwise, map from AI schema
  return {
    personalInfo: {
      fullName: ai.contact?.name || fallback.personalInfo?.fullName || '',
      email: ai.contact?.email || fallback.personalInfo?.email || '',
      phone: ai.contact?.phone || fallback.personalInfo?.phone || '',
      title: ai.contact?.title || ai.experience?.[0]?.title || fallback.personalInfo?.title || '',
      summary: ai.summary || fallback.personalInfo?.summary || '',
      location: ai.contact?.location || ai.experience?.[0]?.location || fallback.personalInfo?.location || '',
    },
    experience: (ai.experience || []).map((e: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      company: e.company || '',
      title: e.title || '',
      location: e.location || '',
      startDate: e.dates?.split('-')[0]?.trim() || '',
      endDate: e.dates?.split('-')[1]?.trim() || '',
      current: e.dates?.toLowerCase().includes('present') || false,
      description: Array.isArray(e.bullets) ? e.bullets : (e.description ? [e.description] : []),
    })),
    education: (ai.education || []).map((e: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      school: e.institution || e.school || '',
      degree: e.degree || '',
      field: '',
      startDate: '',
      endDate: e.year || e.endDate || '',
      description: e.description || '',
    })),
    skills: Array.isArray(ai.skills) ? ai.skills : [],
  };
}

// ---- Auth ----

export const authApi = {
  register: (data: any) => fetchWithAuth('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (data: any) => fetchWithAuth('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  me: () => fetchWithAuth('/auth/me'),
};

// ---- Resumes ----

export const resumesApi = {
  list: () => fetchWithAuth('/resumes'),
  get: async (id: string) => {
    const data = await fetchWithAuth(`/resumes/${id}`);
    if (data.resume) {
      const parsed = typeof data.resume.content === 'string' 
        ? JSON.parse(data.resume.content) 
        : data.resume.content;
      data.resume.content = normalizeResumeContent(parsed);
    }
    return data;
  },
  create: (data: any) => fetchWithAuth('/resumes', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: string, data: any) => fetchWithAuth(`/resumes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: string) => fetchWithAuth(`/resumes/${id}`, {
    method: 'DELETE',
  }),
};

// ---- AI ----

export const aiApi = {
  generateResume: async (content: any, jobDescription?: string) => {
    // Map frontend content to backend expected format
    const userData = {
      contactInfo: JSON.stringify(content.personalInfo),
      experience: content.experience.map((e: any) => 
        `${e.title} at ${e.company}: ${Array.isArray(e.description) ? e.description.join('. ') : e.description}`
      ).join('\n\n'),
      education: content.education.map((e: any) => 
        `${e.degree} from ${e.school}`
      ).join('\n'),
      skills: content.skills.join(', '),
      projects: '', 
    };
    
    const response = await fetchWithAuth('/ai/generate-resume', {
      method: 'POST',
      body: JSON.stringify({ userData, jobDescription }),
    });

    // Normalize AI response to frontend format
    const normalized = normalizeResumeContent(response.generatedContent, content);
    return { ...response, generatedContent: normalized };
  },
  generateCoverLetter: (content: any, jobDescription: string, companyInfo?: any) => {
    // Map frontend content to backend expected format
    const userData = {
      name: content.personalInfo.fullName,
      experience: content.experience.map((e: any) => 
        `${e.title} at ${e.company}`
      ).join(', '),
    };

    return fetchWithAuth('/ai/generate-cover-letter', {
      method: 'POST',
      body: JSON.stringify({ userData, jobDescription, companyInfo }),
    });
  },
  analyze: (content: any, jobDescription: string) => {
    // Backend expects string for resumeContent analysis
    const resumeContent = JSON.stringify(content);
    return fetchWithAuth('/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ resumeContent, jobDescription }),
    });
  },
};

// ---- PDF ----

export const pdfApi = {
  download: async (resumeId: string, template: string = 'modern') => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/pdf/export-resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ resumeId, template }),
    });

    if (!response.ok) throw new Error('Failed to generate PDF');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-${resumeId.slice(0, 8)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
  downloadFull: async (resumeId: string, coverLetter: string, template: string = 'modern') => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/pdf/export-full`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ resumeId, coverLetter, template }),
    });

    if (!response.ok) throw new Error('Failed to generate application PDF');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `application-${resumeId.slice(0, 8)}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};

// ---- Payments ----

export const paymentsApi = {
  createCheckout: (planType: 'monthly' | 'pay_per_resume') => fetchWithAuth('/payments/create-checkout', {
    method: 'POST',
    body: JSON.stringify({ planType }),
  }),
};

// ---- Public/Leads ----

export const publicApi = {
  getStats: () => fetchWithAuth('/public/stats'),
  subscribeLead: (email: string) => fetchWithAuth('/public/lead', {
    method: 'POST',
    body: JSON.stringify({ email }),
  }),
  downloadGuide: () => {
    window.open(`${API_BASE_URL}/public/lead`, '_blank');
  },
};

// ---- Tutorial ----

export const tutorialApi = {
  chat: (message: string, context: any) => fetchWithAuth('/tutorial/chat', {
    method: 'POST',
    body: JSON.stringify({ message, context }),
  }),
};

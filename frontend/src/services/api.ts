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
  get: (id: string) => fetchWithAuth(`/resumes/${id}`),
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
  generateResume: (userData: any, jobDescription?: string) => fetchWithAuth('/ai/generate-resume', {
    method: 'POST',
    body: JSON.stringify({ userData, jobDescription }),
  }),
  generateCoverLetter: (userData: any, jobDescription: string, companyInfo?: string) => fetchWithAuth('/ai/generate-cover-letter', {
    method: 'POST',
    body: JSON.stringify({ userData, jobDescription, companyInfo }),
  }),
  analyze: (resumeContent: any, jobDescription: string) => fetchWithAuth('/ai/analyze', {
    method: 'POST',
    body: JSON.stringify({ resumeContent, jobDescription }),
  }),
};

// ---- PDF ----

export const pdfApi = {
  download: async (resumeId: string) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/pdf/generate/${resumeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) throw new Error('Failed to generate PDF');

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-${resumeId}.pdf`;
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

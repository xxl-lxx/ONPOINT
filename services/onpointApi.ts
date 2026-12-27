const API_BASE = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:8000';
const TOKEN_KEY = 'onpoint-api-token';

export type ImageReference = { mime_type: 'image/jpeg' | 'image/png' | 'image/webp'; data_base64: string };
export type ConceptRequest = {
  project_name: string; vehicle_type: string; target_market: string; target_user: string;
  design_brief: string; constraints: string; design_theme: string; style: string;
  innovation_level: number; extra_direction: string; candidate_count: number;
  references?: ImageReference[];
};
export type ConceptOutput = { index: number; mime_type: string; data_base64: string };
export type ConceptResponse = { status: 'completed'; model: string; outputs: ConceptOutput[] };

function token() { return localStorage.getItem(TOKEN_KEY) || ''; }
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (init.body) headers.set('Content-Type', 'application/json');
  if (token()) headers.set('Authorization', 'Bearer ' + token());
  const response = await fetch(API_BASE + path, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || 'ONPOINT API request failed (' + response.status + ')');
  return data as T;
}
export async function login(password: string): Promise<void> {
  const result = await request<{ access_token: string }>('/api/auth/login', {
    method: 'POST', body: JSON.stringify({ password }),
  });
  localStorage.setItem(TOKEN_KEY, result.access_token);
}
export function logout() { localStorage.removeItem(TOKEN_KEY); }
export function isAuthenticated() { return Boolean(token()); }
export function getApiBaseUrl() { return API_BASE; }
export function getHealth() { return request<{status:string;image_model_configured:boolean;session_configured:boolean}>('/health'); }
export function generateConcepts(payload: ConceptRequest) {
  return request<ConceptResponse>('/api/v1/concepts/generate', { method: 'POST', body: JSON.stringify(payload) });
}
export function analyzeReferences(payload: { references: ImageReference[]; focus?: string }) {
  return request<{analysis:string;model:string}>('/api/v1/references/analyze', { method: 'POST', body: JSON.stringify(payload) });
}

export function generateSeedreamConcepts(payload: ConceptRequest) {
  return request<ConceptResponse>('/api/v1/concepts/generate/seedream', { method: 'POST', body: JSON.stringify(payload) });
}

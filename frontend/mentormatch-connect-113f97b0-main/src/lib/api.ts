import { MentorRecommendationDto } from '@/types/recommendation';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5088/api';
export const BASE_URL = API_BASE_URL.replace('/api', '');

class ApiClient {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');

    if (isJson) {
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Something went wrong');
      }

      return data;
    } else {
      const text = await response.text();

      if (!response.ok) {
        console.error('API Error (Non-JSON):', response.status, text);
        throw new Error(`${response.status} ${response.statusText}: ${text.substring(0, 100)}${text.length > 100 ? '...' : ''}`);
      }

      // Fallback for non-JSON successful responses
      return text as unknown as T;
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  async post<T>(endpoint: string, body?: unknown): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  async put<T>(endpoint: string, body?: unknown): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse<T>(response);
  }

  // Mentor Recommendations
  async getRecommendedMentors(limit: number = 5): Promise<MentorRecommendationDto[]> {
    return this.get<MentorRecommendationDto[]>(`/Recommendation/mentors?limit=${limit}`);
  }

  // Resume Builder
  async generateResume(resumeData: any): Promise<{ resumeText: string }> {
    return this.post<{ resumeText: string }>('/ResumeBuilder/generate', { resumeData });
  }

  async enhanceField(fieldText: string, targetRole: string): Promise<{ enhancedText: string }> {
    const result = await this.post<{ enhancedText?: string; EnhancedText?: string }>('/ResumeBuilder/enhance-field', { fieldText, targetRole });
    return { enhancedText: result.enhancedText || result.EnhancedText || fieldText };
  }

  async fillField(fieldText: string, targetRole: string): Promise<{ enhancedText: string }> {
    const result = await this.post<{ enhancedText?: string; EnhancedText?: string }>('/ResumeBuilder/fill-field', { fieldText, targetRole });
    return { enhancedText: result.enhancedText || result.EnhancedText || fieldText };
  }

  async getResumeTemplate(): Promise<any> {
    return this.get<any>('/ResumeBuilder/template');
  }
}

export const api = new ApiClient();

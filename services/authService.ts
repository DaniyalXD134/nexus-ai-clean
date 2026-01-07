import { User } from '../types';

// Use relative path - Vite proxy will forward /api to http://localhost:5000/api
const API_URL = '/api';

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Login failed');
      }

      // Store JWT token
      localStorage.setItem('nexus_auth_token', data.token);
      localStorage.setItem('nexus_user', JSON.stringify(data.user));

      return data.user;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Make sure the backend is running on port 5000.');
      }
      throw error;
    }
  },

  register: async (email: string, password: string, name?: string): Promise<User> => {
    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || email.split('@')[0],
          email,
          password
        })
      });

      const data = await response.json();

      if (!data.success) {
        const errorMsg = data.errors ? data.errors.join(', ') : data.message;
        throw new Error(errorMsg || 'Registration failed');
      }

      // Store JWT token
      localStorage.setItem('nexus_auth_token', data.token);
      localStorage.setItem('nexus_user', JSON.stringify(data.user));

      return data.user;
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Cannot connect to server. Make sure the backend is running on port 5000.');
      }
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    localStorage.removeItem('nexus_auth_token');
    localStorage.removeItem('nexus_user');
  },

  updateProfile: async (data: Partial<User> & { password?: string }): Promise<User> => {
    const token = localStorage.getItem('nexus_auth_token');

    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!result.success) {
      const errorMsg = result.errors ? result.errors.join(', ') : result.message;
      throw new Error(errorMsg || 'Profile update failed');
    }

    // Update stored user
    localStorage.setItem('nexus_user', JSON.stringify(result.user));

    // If password was changed, clear token to force re-login
    if (result.requireReauth) {
      localStorage.removeItem('nexus_auth_token');
    }

    return result.user;
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('nexus_user');
    const token = localStorage.getItem('nexus_auth_token');

    if (!userStr || !token) {
      return null;
    }

    return JSON.parse(userStr);
  },

  getToken: (): string | null => {
    return localStorage.getItem('nexus_auth_token');
  }
};
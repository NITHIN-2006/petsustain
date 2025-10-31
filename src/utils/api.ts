import { projectId, publicAnonKey } from './supabase/info';
import { supabase } from './supabase/client';

export async function apiCall(endpoint: string, options: RequestInit = {}) {
  // Get current session from Supabase (handles token refresh automatically)
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  // Load projectId/publicAnonKey dynamically to avoid duplication in bundles
  const { projectId, publicAnonKey } = await import('./supabase/info');
  const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-a8bc91bd`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (err: any) {
    // Network error or DNS issue
    throw new Error(`Network request failed: ${err.message || err}`);
  }

  if (!response.ok) {
    // Try to extract error body
    let errorBody: any = { error: 'Request failed' };
    try {
      errorBody = await response.json();
    } catch (_) {
      // ignore
    }
    throw new Error(errorBody.error || `HTTP error! status: ${response.status}`);
  }

  try {
    return await response.json();
  } catch (_) {
    return null;
  }
}

// Pickup API
export const pickupAPI = {
  create: async (data: any) => {
    return apiCall('/pickups', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getMyPickups: async () => {
    return apiCall('/pickups/my');
  },

  assign: async (pickupId: string) => {
    return apiCall(`/pickups/${pickupId}/assign`, {
      method: 'POST',
    });
  },

  submitTest: async (pickupId: string, testData: any) => {
    return apiCall(`/pickups/${pickupId}/test`, {
      method: 'POST',
      body: JSON.stringify(testData),
    });
  },

  markDelivered: async (pickupId: string) => {
    return apiCall(`/pickups/${pickupId}/deliver`, {
      method: 'POST',
    });
  },
};

// Rider API
export const riderAPI = {
  updateLocation: async (lat: number, lng: number) => {
    try {
      return await apiCall('/riders/location', {
        method: 'POST',
        body: JSON.stringify({ lat, lng }),
      });
    } catch (err: any) {
      // Network or server error: log and return a soft-failure object
      console.warn('riderAPI.updateLocation failed:', err?.message || err);
      return { success: false, error: err?.message || 'Network error' };
    }
  },

  getNearbyPickups: async () => {
    try {
      return await apiCall('/riders/nearby-pickups');
    } catch (err: any) {
      console.warn('riderAPI.getNearbyPickups failed:', err?.message || err);
      // Return empty pickups list so UI can continue to function
      return { pickups: [] };
    }
  },
};

// Analytics API
export const analyticsAPI = {
  getData: async () => {
    return apiCall('/analytics');
  },
};

// Admin API
export const adminAPI = {
  getAllPickups: async () => {
    return apiCall('/admin/pickups');
  },
};

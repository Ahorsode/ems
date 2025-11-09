/**
 * API Configuration and Helper Functions
 * Connects frontend to PHP backend
 */

// API Configuration
// BASE_URL detection: allow an explicit override via window.__API_BASE__ (useful for testing),
// otherwise try a sensible default for XAMPP (relative path) and fall back to local dev server on 127.0.0.1:8080.
const _detectedBase = (function(){
    if (typeof window !== 'undefined' && window.__API_BASE__) return window.__API_BASE__;
    try {
        // If front-end is being served from a path that includes '/frontend', assume XAMPP layout and use a relative path
        // NOTE: adjusted to point to the project folder `finalems` used in this workspace
        if (typeof window !== 'undefined' && window.location && window.location.pathname.includes('/frontend')) {
            return '/finalems/backend/public';
        }
    } catch (e) {
        // ignore
    }
    // Fallback to local php dev server if available
    return 'http://127.0.0.1:8080';
})();

const API_CONFIG = {
    BASE_URL: _detectedBase,
    ENDPOINTS: {
        // Auth
        REGISTER: '/api/auth/register',
        LOGIN: '/api/auth/login',
        
        // Events
        EVENTS: '/api/events',
        EVENT_DETAIL: (id) => `/api/events/${id}`,
        MY_EVENTS: '/api/events/organizer/my-events',
        APPROVE_EVENT: (id) => `/api/events/${id}/approve`,

        // Event Community
        EVENT_MESSAGES: (eventId) => `/api/events/${eventId}/messages`,
        EVENT_MESSAGE_DETAIL: (eventId, messageId) => `/api/events/${eventId}/messages/${messageId}`,
        PIN_MESSAGE: (eventId, messageId) => `/api/events/${eventId}/messages/${messageId}/pin`,
        UNPIN_MESSAGE: (eventId, messageId) => `/api/events/${eventId}/messages/${messageId}/unpin`,
        EVENT_POLLS: (eventId) => `/api/events/${eventId}/polls`,
        POLL_DETAIL: (eventId, pollId) => `/api/events/${eventId}/polls/${pollId}`,
        POLL_VOTE: (eventId, pollId) => `/api/events/${eventId}/polls/${pollId}/vote`,
        POLL_TOGGLE: (eventId, pollId) => `/api/events/${eventId}/polls/${pollId}/toggle`,
    }
};

// Token Management
const TokenManager = {
    get: () => localStorage.getItem('access_token'),
    set: (token) => localStorage.setItem('access_token', token),
    remove: () => localStorage.removeItem('access_token'),
    isValid: () => !!TokenManager.get()
};

// User Management
const UserManager = {
    get: () => JSON.parse(localStorage.getItem('user') || 'null'),
    set: (user) => localStorage.setItem('user', JSON.stringify(user)),
    remove: () => localStorage.removeItem('user'),
    isLoggedIn: () => !!UserManager.get()
};

// API Client
class APIClient {
    /**
     * Make HTTP request to API
     */
    static async request(endpoint, options = {}) {
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        const token = TokenManager.get();
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const contentType = response.headers.get('content-type');

            if (!response.ok) {
                // If the server sent a JSON error, use it. Otherwise, use the text.
                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || `Server error: ${response.status}`);
                } else {
                    const errorText = await response.text();
                    throw new Error(`Server returned non-JSON response (Status: ${response.status}): ${errorText.substring(0, 200)}...`);
                }
            }

            // Ensure the successful response is actually JSON before parsing
            if (!contentType || !contentType.includes('application/json')) {
                const responseText = await response.text();
                throw new Error(`Expected JSON but received '${contentType || 'no content type'}'. Response: ${responseText.substring(0, 200)}...`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            
            // Handle 401 Unauthorized
            if (error.message.includes('401') || error.message.includes('Authentication required')) {
                TokenManager.remove();
                UserManager.remove();
                window.location.href = '/frontend/public/login.html';
            }
            
            throw error;
        }
    }

    /**
     * GET request
     */
    static async get(endpoint, params = {}) {
        const queryString = new URLSearchParams(params).toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;
        
        return this.request(url, { method: 'GET' });
    }

    /**
     * POST request
     */
    static async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    /**
     * PUT request
     */
    static async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    /**
     * PATCH request
     */
    static async patch(endpoint, data) {
        return this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

    /**
     * DELETE request
     */
    static async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
}

// Authentication API
const AuthAPI = {
    /**
     * Register new user
     */
    async register(userData) {
        const response = await APIClient.post(API_CONFIG.ENDPOINTS.REGISTER, userData);
        return response;
    },

    /**
     * Login user
     */
    async login(email, password) {
        const response = await APIClient.post(API_CONFIG.ENDPOINTS.LOGIN, { email, password });
        
        if (response.access_token) {
            TokenManager.set(response.access_token);
            // Decode token to get user info (basic JWT decode)
            const payload = JSON.parse(atob(response.access_token.split('.')[1]));
            UserManager.set({
                user_id: payload.sub,
                email: payload.email,
                role: payload.role
            });
        }
        
        return response;
    },

    /**
     * Logout user
     */
    logout() {
        TokenManager.remove();
        UserManager.remove();
        window.location.href = '/frontend/public/index.html';
    },

    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        return TokenManager.isValid() && UserManager.isLoggedIn();
    },

    /**
     * Get current user
     */
    getCurrentUser() {
        return UserManager.get();
    }
};

// Events API
const EventsAPI = {
    /**
     * Get all events with filters
     */
    async getEvents(filters = {}) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENTS, filters);
    },

    /**
     * Get single event by ID
     */
    async getEvent(eventId) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENT_DETAIL(eventId));
    },

    /**
     * Create new event (Organizer/Admin only)
     */
    async createEvent(eventData) {
        return await APIClient.post(API_CONFIG.ENDPOINTS.EVENTS, eventData);
    },

    /**
     * Update event (Owner/Admin only)
     */
    async updateEvent(eventId, eventData) {
        return await APIClient.put(API_CONFIG.ENDPOINTS.EVENT_DETAIL(eventId), eventData);
    },

    /**
     * Delete event (Owner/Admin only)
     */
    async deleteEvent(eventId) {
        return await APIClient.delete(API_CONFIG.ENDPOINTS.EVENT_DETAIL(eventId));
    },

    /**
     * Get my events (Organizer only)
     */
    async getMyEvents() {
        return await APIClient.get(API_CONFIG.ENDPOINTS.MY_EVENTS);
    },

    /**
     * Approve/Reject event (Admin only)
     */
    async approveEvent(eventId, status) {
        return await APIClient.patch(API_CONFIG.ENDPOINTS.APPROVE_EVENT(eventId), {
            approval_status: status
        });
    },

    /**
     * Search events
     */
    async searchEvents(query) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENTS, { search: query });
    },

    /**
     * Filter events by location
     */
    async filterByLocation(location) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENTS, { location });
    },

    /**
     * Filter events by category
     */
    async filterByCategory(categoryId) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENTS, { category_id: categoryId });
    },

    /**
     * Filter events by date range
     */
    async filterByDateRange(dateFrom, dateTo) {
        return await APIClient.get(API_CONFIG.ENDPOINTS.EVENTS, {
            date_from: dateFrom,
            date_to: dateTo
        });
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APIClient, AuthAPI, EventsAPI, TokenManager, UserManager, Utils, API_CONFIG };
}

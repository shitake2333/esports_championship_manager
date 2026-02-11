import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';

// Configure axios base URL
axios.defaults.baseURL = 'http://localhost:3000';

export interface User {
    id: number;
    username: string;
    email: string;
    avatarUrl?: string;
    roles?: { role: { name: string } }[];
}

export const useAuthStore = defineStore('auth', () => {
    const token = ref<string | null>(localStorage.getItem('token'));
    const user = ref<User | null>(null);

    const isAuthenticated = computed(() => !!token.value);

    const setToken = (newToken: string | null) => {
        token.value = newToken;
        if (newToken) {
            localStorage.setItem('token', newToken);
            axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        } else {
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
        }
    };

    // Initialize axios header if token exists
    if (token.value) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`;
    }

    const login = async (username: string, password: string) => {
        try {
            const response = await axios.post('/auth/login', { username, password });
            const { access_token, user: userData } = response.data;
            setToken(access_token);
            user.value = userData;
            return true;
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const register = async (username: string, email: string, password: string) => {
        try {
            const response = await axios.post('/auth/register', { username, email, password });
            const { access_token, user: userData } = response.data;
            setToken(access_token);
            user.value = userData;
            return true;
        } catch (error) {
            console.error('Registration failed', error);
            throw error;
        }
    };

    const logout = () => {
        setToken(null);
        user.value = null;
    };

    const fetchProfile = async () => {
        if (!token.value) return;
        try {
            const response = await axios.get('/auth/profile');
            user.value = response.data;
        } catch (error) {
            console.error('Fetch profile failed', error);
            logout();
        }
    };

    return {
        token,
        user,
        isAuthenticated,
        login,
        register,
        logout,
        fetchProfile,
    };
});

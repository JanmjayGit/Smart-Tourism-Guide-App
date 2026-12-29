import { startTransition, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import apiEndpoints from '@/util/apiEndpoints';

import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    // Check if user is logged in on mount
    useEffect(() => {
        let mounted = true;
        queueMicrotask(() => {
            if (!mounted) return;
            const token = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');

            if (token && savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                    setIsAuthenticated(true);
                } catch (error) {
                    console.error('Error parsing saved user:', error);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        });
        return () => { mounted = false; };
    }, []);

    // Login function
    const login = async (username, password) => {
        try {
            const response = await axios.post(apiEndpoints.LOGIN, { username, password });
            const { token, ...userData } = response.data;

            // Save to localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(userData));

            // Update state
            setUser(userData);
            setIsAuthenticated(true);

            return { success: true, user: userData };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed. Please check your credentials.'
            };
        }
    };

    // Register function
    const register = async (userData) => {
        try {
            const response = await axios.post(apiEndpoints.REGISTER, userData);
            const { token, ...user } = response.data;

            // Save to localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Update state
            setUser(user);
            setIsAuthenticated(true);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed. Please try again.'
            };
        }
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Commit the route and session change together so the protected route
        // never renders signed out while we are still on the previous page.
        startTransition(() => {
            setUser(null);
            setIsAuthenticated(false);
            navigate('/', { replace: true });
        });
    };

    // Check if user has admin role
    const isAdmin = () => {
        return user?.role === 'ROLE_ADMIN' || user?.roles?.includes('ROLE_ADMIN');
    };

    // Update user in state + localStorage (called after profile/settings save)
    const updateUser = (updatedFields) => {
        const merged = { ...user, ...updatedFields };
        localStorage.setItem('user', JSON.stringify(merged));
        setUser(merged);
    };

    const value = {
        user,
        loading,
        isAuthenticated,
        login,
        register,
        logout,
        isAdmin,
        updateUser,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

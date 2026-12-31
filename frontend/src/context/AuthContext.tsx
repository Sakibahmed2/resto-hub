/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, type ReactNode } from 'react'
import api from '../api/client';
import type { AuthResponse } from '../types';


interface AuthContextValue {
    token: string | null;
    email: string | null;
    isAdmin: boolean;
    login: (userEmail: string, password: string) => Promise<AuthResponse>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem('restohub_token'));
    const [email, setEmail] = useState<string | null>(() => localStorage.getItem('restohub_email'));

    const login = async (userEmail: string, password: string): Promise<AuthResponse> => {
        const { data } = await api.post<AuthResponse>('/auth/login', { email: userEmail, password });
        localStorage.setItem('restohub_token', data.token);
        localStorage.setItem('restohub_email', data.email);
        setToken(data.token);
        setEmail(data.email);
        return data;
    };

    const logout = () => {
        localStorage.removeItem('restohub_token');
        localStorage.removeItem('restohub_email');
        setToken(null);
        setEmail(null);
    };

    return (
        <AuthContext.Provider value={{ token, email, isAdmin: Boolean(token), login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}


export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
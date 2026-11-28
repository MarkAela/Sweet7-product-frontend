
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("auth_user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("auth_token");
    });

    const [loading, setLoading] = useState(false);

    // Listen for unauthorized API responses
    useEffect(() => {
        const handleUnauthorized = () => {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_user");

            setToken(null);
            setUser(null);
        };

        window.addEventListener("auth:unauthorized", handleUnauthorized);

        return () => {
            window.removeEventListener("auth:unauthorized", handleUnauthorized);
        };
    }, []);

    // Save authentication information
    const saveAuth = (data) => {
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("auth_user", JSON.stringify(data.user));

        setToken(data.token);
        setUser(data.user);
    };

    // Register new account
    const register = async (formData) => {
        setLoading(true);

        try {
            const response = await api.post("/register", formData);

            saveAuth(response.data);

            return response.data;

        } finally {
            setLoading(false);
        }
    };

    // Login existing account
    const login = async (credentials) => {
        setLoading(true);

        try {
            const response = await api.post("/login", credentials);

            saveAuth(response.data);

            return response.data;

        } finally {
            setLoading(false);
        }
    };

    // Logout authenticated user
    const logout = async () => {
        setLoading(true);

        try {
            await api.post("/logout");

        } finally {
            // Clear authentication information
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_user");

            // Update application authentication state
            setToken(null);
            setUser(null);

            setLoading(false);
        }
    };

    const isAuthenticated = Boolean(token && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated,
                register,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook for accessing authentication
export const useAuth = () => {
    return useContext(AuthContext);
};

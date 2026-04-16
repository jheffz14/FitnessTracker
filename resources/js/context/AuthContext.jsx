import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/axios';

const AuthContext = createContext(null);

/**
 * Helper to apply the theme to the HTML document and persist it in localStorage.
 * This allows the theme to stay active even when the user is logged out.
 */
// Change 1: Update applyTheme to be more flexible
function applyTheme(isDark) {
    // If isDark is null or undefined, don't do anything
    if (isDark === null || isDark === undefined) return;

    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Change 2: Improved logic for setting user theme
    const setUserWithTheme = (newUser) => {
        // Only apply if the profile and is_dark_mode explicitly exist
        if (newUser?.profile && newUser.profile.is_dark_mode !== null) {
            applyTheme(newUser.profile.is_dark_mode);
        } else {
            // Fallback: If DB is empty, use whatever is in localStorage right now
            const saved = localStorage.getItem('theme');
            if (saved) document.documentElement.setAttribute('data-theme', saved);
        }
        setUser(newUser);
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const savedTheme = localStorage.getItem('theme');

        // 1. Immediately apply the saved theme from localStorage (if it exists)
        // This prevents the "white flash" on the login page.
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }

        if (token) {
            api.get('/api/me')
                .then(res => {
                    // 2. Sync theme with the database preference once logged in
                    setUserWithTheme(res.data);
                })
                .catch(() => {
                    localStorage.removeItem('token');
                    setUser(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

   const register = async (name, email, password, password_confirmation, gender) => {
    // 1. Clear any old data first
    localStorage.removeItem('token');
    setUser(null);

    const res = await api.post('/api/register', {
        name, email, password, password_confirmation, gender // Send gender to API
    });

    // 2. Set new data
    localStorage.setItem('token', res.data.token);
    setUserWithTheme(res.data.user);
};

    const login = async (email, password) => {
        const res = await api.post('/api/login', { email, password });
        localStorage.setItem('token', res.data.token);
        setUserWithTheme(res.data.user);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        // We removed the line that forced 'light' mode here.
        // The theme will now stay as whatever it was last set to.
        api.post('/api/logout').catch(() => {});
    };

    return (
        <AuthContext.Provider value={{ user, setUser: setUserWithTheme, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

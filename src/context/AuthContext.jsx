import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadUsers = () => {
        try {
            const raw = localStorage.getItem('users');
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    const saveUsers = (users) => {
        localStorage.setItem('users', JSON.stringify(users));
    };

    const isStrongPassword = (value) => {
        // Min 8 chars, at least 1 uppercase, 1 lowercase, 1 number, 1 special char
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value || '');
    };

    useEffect(() => {
        // Check local storage for existing session
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        // Simulate API call
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const users = loadUsers();
                const found = users.find((u) => u.email?.toLowerCase() === email?.toLowerCase());
                if (!found || found.password !== password) {
                    reject(new Error('Invalid credentials'));
                    return;
                }

                const userData = { name: found.name, email: found.email, avatar: found.avatar };
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                resolve(userData);
            }, 1000);
        });
    };

    const signup = async (name, email, password) => {
        // Simulate API call
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const users = loadUsers();
                const normalizedEmail = email?.trim().toLowerCase();
                if (!normalizedEmail) {
                    reject(new Error('Email is required'));
                    return;
                }

                if (!isStrongPassword(password)) {
                    reject(new Error('Password must be at least 8 characters and include 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.'));
                    return;
                }

                const exists = users.some((u) => u.email?.toLowerCase() === normalizedEmail);
                if (exists) {
                    reject(new Error('Email already registered'));
                    return;
                }

                const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name || 'User')}`;
                const newUser = { name, email: normalizedEmail, password, avatar };

                saveUsers([...users, newUser]);

                const userData = { name: newUser.name, email: newUser.email, avatar: newUser.avatar };
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                resolve(userData);
            }, 1000);
        });
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

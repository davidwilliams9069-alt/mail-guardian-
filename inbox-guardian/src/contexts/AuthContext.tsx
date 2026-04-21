import React, { createContext, useContext, useEffect, useState } from 'react';
import CryptoJS from 'crypto-js';

const USERS_KEY = 'ig_auth_users';
const SESSION_KEY = 'ig_auth_session';
const VAULT_SECRET = 'inbox-guardian-vault-2024';

export interface StoredUser {
  email: string;
  userName: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface UsersMap {
  [email: string]: StoredUser;
}

interface AuthContextType {
  currentUser: StoredUser | null;
  isAuthenticated: boolean;
  register: (email: string, password: string, userName: string) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function encrypt(data: any): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), VAULT_SECRET).toString();
}

function decrypt<T>(ciphertext: string): T | null {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, VAULT_SECRET);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch {
    return null;
  }
}

function loadUsers(): UsersMap {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) return {};
  return decrypt<UsersMap>(raw) || {};
}

function saveUsers(users: UsersMap) {
  localStorage.setItem(USERS_KEY, encrypt(users));
}

function hashPassword(password: string, salt: string): string {
  return CryptoJS.PBKDF2(password, salt, { keySize: 256 / 32, iterations: 10000 }).toString();
}

function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(128 / 8).toString();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(() => {
    const sessionEmail = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!sessionEmail) return null;
    const users = loadUsers();
    return users[sessionEmail.toLowerCase()] || null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(SESSION_KEY, currentUser.email);
    }
  }, [currentUser]);

  const register = (email: string, password: string, userName: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Please enter a valid email address.' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
    if (!userName.trim()) return { ok: false, error: 'Please enter a display name.' };

    const users = loadUsers();
    if (users[cleanEmail]) return { ok: false, error: 'An account with this email already exists.' };

    const salt = generateSalt();
    const newUser: StoredUser = {
      email: cleanEmail,
      userName: userName.trim(),
      passwordHash: hashPassword(password, salt),
      salt,
      createdAt: new Date().toISOString(),
    };
    users[cleanEmail] = newUser;
    saveUsers(users);
    setCurrentUser(newUser);
    return { ok: true };
  };

  const login = (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const users = loadUsers();
    const user = users[cleanEmail];
    if (!user) return { ok: false, error: 'No account found with this email.' };
    const hash = hashPassword(password, user.salt);
    if (hash !== user.passwordHash) return { ok: false, error: 'Incorrect password.' };
    setCurrentUser(user);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider
      value={{ currentUser, isAuthenticated: !!currentUser, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import CryptoJS from 'crypto-js';
import { useAuth } from '@/contexts/AuthContext';

const SECRET_KEY = 'inbox-guardian-2024';
const STORAGE_PREFIX = 'ig_user_data_';

export interface Campaign {
  id: string;
  name: string;
  domain: string;
  startDate: string;
  status: 'active' | 'paused' | 'complete';
  targetVolume: number;
  emailsSent: number;
  currentStage: number;
}

export interface UserData {
  userName: string;
  isRegistered: boolean;
  warmupStartDate: string | null;
  campaigns: Campaign[];
}

interface UserContextType {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  updateUserData: (updates: Partial<UserData>) => void;
  clearUserData: () => void;
}

const defaultUserData: UserData = {
  userName: '',
  isRegistered: false,
  warmupStartDate: null,
  campaigns: [],
};

const UserContext = createContext<UserContextType | undefined>(undefined);

function encryptData(data: any): string {
  return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
}

function decryptData(ciphertext: string): any {
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch {
    return null;
  }
}

function loadUserData(email: string | null, fallbackName: string): UserData {
  if (!email) return defaultUserData;
  const stored = localStorage.getItem(STORAGE_PREFIX + email);
  if (stored) {
    const decrypted = decryptData(stored);
    if (decrypted) return { ...defaultUserData, ...decrypted };
  }
  return {
    ...defaultUserData,
    userName: fallbackName,
    isRegistered: true,
    warmupStartDate: new Date().toISOString(),
  };
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const email = currentUser?.email || null;
  const [userData, setUserData] = useState<UserData>(() =>
    loadUserData(email, currentUser?.userName || ''),
  );
  const lastEmail = useRef<string | null>(email);

  // Reload when user changes (login / logout / switch)
  useEffect(() => {
    if (lastEmail.current !== email) {
      setUserData(loadUserData(email, currentUser?.userName || ''));
      lastEmail.current = email;
    }
  }, [email, currentUser?.userName]);

  // Persist on change
  useEffect(() => {
    if (!email) return;
    localStorage.setItem(STORAGE_PREFIX + email, encryptData(userData));
  }, [userData, email]);

  const updateUserData = (updates: Partial<UserData>) => {
    setUserData((prev) => ({ ...prev, ...updates }));
  };

  const clearUserData = () => {
    if (email) localStorage.removeItem(STORAGE_PREFIX + email);
    setUserData(defaultUserData);
  };

  return (
    <UserContext.Provider value={{ userData, setUserData, updateUserData, clearUserData }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('useUser must be used within a UserProvider');
  return context;
}

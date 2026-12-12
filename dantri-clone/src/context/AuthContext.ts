import { createContext } from "react";
import type { UserProfile } from "../types/auth";

export interface AuthResult {
    success: boolean;
    error?: string;
}

export interface AuthContextValue {
    user: UserProfile | null;
    isAuthOpen: boolean;
    openAuthModal: () => void;
    closeAuthModal: () => void;
    login: (email: string, password: string) => AuthResult;
    register: (name: string, email: string, password: string) => AuthResult;
    logout: () => void;
    updateProfile: (updates: Partial<Omit<UserProfile, "email">>) => void;
}
// context Object -> dùng useContext để truy cập 
export const AuthContext = createContext<AuthContextValue | null>(null);

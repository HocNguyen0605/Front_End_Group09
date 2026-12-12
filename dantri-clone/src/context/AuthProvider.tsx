import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { StoredAccount, UserProfile } from "../types/auth";
import { AuthContext } from "./AuthContext";
import type { AuthResult } from "./AuthContext";

const DEFAULT_DEMO_ACCOUNT: StoredAccount = {
    email: "demo@dantri.com.vn",
    password: "dantri123",
    name: "Nguyễn Huy",
    birthDate: "",
    gender: "",
    phone: "",
};

function toUserProfile(account: StoredAccount): UserProfile {
    return {
        name: account.name,
        email: account.email,
        birthDate: account.birthDate || "",
        gender: account.gender || "",
        phone: account.phone || "",
    };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useLocalStorage<UserProfile | null>("mockAuthUser", null);
    const [accounts, setAccounts] = useLocalStorage<StoredAccount[]>(
        "mockAuthAccounts",
        [DEFAULT_DEMO_ACCOUNT]
    );
    const [isAuthOpen, setIsAuthOpen] = useState(false);

    const openAuthModal = useCallback(() => setIsAuthOpen(true), []);
    const closeAuthModal = useCallback(() => setIsAuthOpen(false), []);

    const login = useCallback(
        (email: string, password: string): AuthResult => {
            const normalizedEmail = email.trim().toLowerCase();
            const matched = accounts.find(
                (acc) => acc.email.toLowerCase() === normalizedEmail
            );

            if (!matched || matched.password !== password) {
                return {
                    success: false,
                    error: "Email hoặc mật khẩu không chính xác.",
                };
            }

            setUser(toUserProfile(matched));
            return { success: true };
        },
        [accounts, setUser]
    );

    const register = useCallback(
        (name: string, email: string, password: string): AuthResult => {
            const trimmedName = name.trim();
            const normalizedEmail = email.trim().toLowerCase();
            if (!trimmedName) {
                return { success: false, error: "Vui lòng nhập họ và tên." };
            }
            const exists = accounts.some(
                (acc) => acc.email.toLowerCase() === normalizedEmail
            );
            if (exists) {
                return {
                    success: false,
                    error: "Email này đã được đăng ký.",
                };
            }
            const newAccount: StoredAccount = {
                name: trimmedName,
                email: normalizedEmail,
                password,
                birthDate: "",
                gender: "",
                phone: "",
            };

            setAccounts((prev) => [...prev, newAccount]);
            setUser(toUserProfile(newAccount));
            return { success: true };
        },
        [accounts, setAccounts, setUser]
    );

    const logout = useCallback(() => {
        setUser(null);
    }, [setUser]);

    const updateProfile = useCallback(
        (updates: Partial<Omit<UserProfile, "email">>) => {
            setUser((prevUser) => {
                if (!prevUser) return null;
                const updatedUser: UserProfile = {
                    ...prevUser,
                    ...updates,
                };

                setAccounts((prevAccounts) =>
                    prevAccounts.map((acc) =>
                        acc.email.toLowerCase() === prevUser.email.toLowerCase()
                            ? { ...acc, ...updates }
                            : acc
                    )
                );

                return updatedUser;
            });
        },
        [setAccounts, setUser]
    );

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthOpen,
                openAuthModal,
                closeAuthModal,
                login,
                register,
                logout,
                updateProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

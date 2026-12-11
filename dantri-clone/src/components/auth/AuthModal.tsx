import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createPortal } from "react-dom";
import { FiEye, FiEyeOff, FiX } from "react-icons/fi";
import styles from "./AuthModal.module.css";

type AuthTab = "login" | "register";

interface MockUser {
    name: string;
    email: string;
}

interface AuthModalProps {
    onClose: () => void;
    onLogin: (user: MockUser) => void;
}

const MOCK_ACCOUNT = {
    email: "demo",
    password: "dantri123",
    name: "demo",
};

function AuthModal({ onClose, onLogin }: AuthModalProps) {
    const [activeTab, setActiveTab] = useState<AuthTab>("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [registerMessage, setRegisterMessage] = useState("");

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") onClose();
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    function selectTab(tab: AuthTab) {
        setActiveTab(tab);
        setLoginError("");
        setRegisterMessage("");
    }

    function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoginError("");

        if (
            email.trim().toLowerCase() !== MOCK_ACCOUNT.email ||
            password !== MOCK_ACCOUNT.password
        ) {
            setLoginError("Email hoặc mật khẩu không chính xác.");
            return;
        }

        onLogin({ name: MOCK_ACCOUNT.name, email: MOCK_ACCOUNT.email });
        onClose();
    }
    // đk 
    function handleRegister(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setRegisterMessage("");
    }

    return createPortal(
        <div
            className={styles.backdrop}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="auth-modal-title"
            >
                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="Đóng"
                >
                    <FiX />
                </button>

                <h1 id="auth-modal-title" className={styles.visuallyHidden}>
                    Đăng nhập hoặc đăng ký
                </h1>

                <div className={styles.tabs} role="tablist" aria-label="Tài khoản">
                    <button
                        type="button"
                        role="tab"
                        id="login-tab"
                        aria-selected={activeTab === "login"}
                        aria-controls="login-panel"
                        className={`${styles.tab} ${activeTab === "login" ? styles.activeTab : ""}`}
                        onClick={() => selectTab("login")}
                    >
                        Đăng nhập
                    </button>
                    <button
                        type="button"
                        role="tab"
                        id="register-tab"
                        aria-selected={activeTab === "register"}
                        aria-controls="register-panel"
                        className={`${styles.tab} ${activeTab === "register" ? styles.activeTab : ""}`}
                        onClick={() => selectTab("register")}
                    >
                        Đăng ký
                    </button>
                </div>

                {activeTab === "login" ? (
                    <form
                        id="login-panel"
                        role="tabpanel"
                        aria-labelledby="login-tab"
                        className={styles.form}
                        onSubmit={handleLogin}
                    >
                        <p className={styles.formTitle}>Đăng nhập với Email</p>

                        <label className={styles.label} htmlFor="login-email">
                            Email <span>*</span>
                        </label>
                        <input
                            id="login-email"
                            className={styles.input}
                            type="email"
                            autoComplete="email"
                            placeholder="Nhập Email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            autoFocus
                        />

                        <label className={styles.label} htmlFor="login-password">
                            Mật khẩu <span>*</span>
                        </label>
                        <div className={styles.passwordField}>
                            <input
                                id="login-password"
                                className={styles.input}
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Nhập mật khẩu"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />
                            <button
                                type="button"
                                className={styles.passwordToggle}
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>

                        {loginError && (
                            <p className={styles.errorMessage} role="alert">
                                {loginError}
                            </p>
                        )}
                        <button type="submit" className={styles.submitButton}>
                            Đăng nhập
                        </button>
                    </form>
                ) : (
                    <form
                        id="register-panel"
                        role="tabpanel"
                        aria-labelledby="register-tab"
                        className={styles.form}
                        onSubmit={handleRegister}
                    >
                        <p className={styles.formTitle}>Đăng ký với Email</p>

                        <label className={styles.label} htmlFor="register-name">
                            Họ và tên <span>*</span>
                        </label>
                        <input
                            id="register-name"
                            className={styles.input}
                            type="text"
                            autoComplete="name"
                            placeholder="Nhập họ và tên"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={50}
                            required
                        />

                        <label className={styles.label} htmlFor="register-email">
                            Email <span>*</span>
                        </label>
                        <input
                            id="register-email"
                            className={styles.input}
                            type="email"
                            autoComplete="email"
                            placeholder="Nhập Email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />

                        <label className={styles.label} htmlFor="register-password">
                            Mật khẩu <span>*</span>
                        </label>
                        <div className={styles.passwordField}>
                            <input
                                id="register-password"
                                className={styles.input}
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Nhập mật khẩu"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                minLength={6}
                                required
                            />
                            <button
                                type="button"
                                className={styles.passwordToggle}
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            >
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>

                        {registerMessage && (
                            <p className={styles.infoMessage} role="status">
                                {registerMessage}
                            </p>
                        )}
                        <button type="submit" className={styles.submitButton}>
                            Đăng ký
                        </button>
                    </form>
                )}
            </section>
        </div>,
        document.body
    );
}

export default AuthModal;

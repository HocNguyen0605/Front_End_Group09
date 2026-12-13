import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiChevronDown, FiSearch, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "../../../hooks/useAuth";
import AuthModal from "../../auth/AuthModal";
import ThemeToggle from "../../ui/ThemeToggle/index";
import Navbar from "../Navbar/index";
import styles from "./Header.module.css";
import WeatherWidget from "./WeatherWidget";

const DTINEWS_URL = "https://dtinews.dantri.com.vn";
const NOIVU_URL = "https://noivuxahoi.dantri.com.vn";

function getAvatarInitial(name: string): string {
    const trimmed = name.trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : "U";
}

function getShortName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return parts.length > 0 ? parts[parts.length - 1] : name;
}
function Header() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const { user, isAuthOpen, openAuthModal, closeAuthModal, logout } = useAuth();
    const searchRef = useRef<HTMLDivElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const [keyword, setKeyword] = useState("");

    useEffect(() => {
        if (!isSearchOpen && !isUserMenuOpen) return;

        function handleClickOut(event: MouseEvent) {
            const target = event.target as Node;
            if (isSearchOpen && searchRef.current && !searchRef.current.contains(target)) {
                setIsSearchOpen(false);
            }
            if (isUserMenuOpen && userMenuRef.current && !userMenuRef.current.contains(target)) {
                setIsUserMenuOpen(false);
            }
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsSearchOpen(false);
                setIsUserMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOut);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOut);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isSearchOpen, isUserMenuOpen]);

    function handleSearch(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const searchValue = keyword.trim();
        if (!searchValue) return;
        setIsSearchOpen(false);
        navigate(
            `/search?q=${encodeURIComponent(searchValue)}`
        );
    }
    function handleNavigateAccount(path: string) {
        setIsUserMenuOpen(false);
        navigate(path);
    }
    function handleLogout() {
        setIsUserMenuOpen(false);
        logout();
        if (location.pathname.startsWith("/tai-khoan")) {
            navigate("/");
        }
    }
    return (
        <header className={styles.header}>
            <div className={styles.mainHeader}>
                <div className={styles.container}>

                    {/* logo + ngày + thời tiết */}
                    <div className={styles.left}>
                        <Link to="/" className={styles.logo}>DÂNTRÍ</Link>
                        <WeatherWidget />
                    </div>

                    {/* DTiNews | Nội vụ */}
                    <div className={styles.partners}>
                        <a href={DTINEWS_URL}
                           target="_blank"
                           rel="noopener noreferrer"
                           className={styles.partnerLink}>
                        <span className={`${styles.partnerBadge} ${styles.badgeDti}`}>dti</span>
                        DTiNews
                    </a>
                    <span className={styles.divider} />          {/* đường kẻ đứng */}
                    <a href={NOIVU_URL}
                       target="_blank"
                       rel="noopener noreferrer"
                       className={styles.partnerLink}>
                    <span className={`${styles.partnerBadge} ${styles.badgeNoivu}`}>N</span>
                    Nội vụ &amp; Xã hội
                </a>
            </div>

            {/* Đăng nhập + kính lúp + chỉnh màu */}
            <div className={styles.actions}>
                {user ? (
                    <div className={styles.userMenuWrapper} ref={userMenuRef}>
                        <button
                            type="button"
                            className={styles.userTrigger}
                            onClick={() => setIsUserMenuOpen((open) => !open)}
                            aria-expanded={isUserMenuOpen}
                            aria-haspopup="menu"
                        >
                            <span className={styles.userAvatar} aria-hidden="true">
                                {getAvatarInitial(user.name)}
                            </span>
                            <span className={styles.userGreeting}>
                                Chào, <strong>{getShortName(user.name)}</strong>
                            </span>
                            <FiChevronDown
                                className={`${styles.userChevron} ${isUserMenuOpen ? styles.userChevronOpen : ""}`}
                            />
                        </button>

                        {isUserMenuOpen && (
                            <div className={styles.userDropdown} role="menu">
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={styles.userDropdownItem}
                                    onClick={() => handleNavigateAccount("/tai-khoan/thong-tin")}
                                >
                                    Thông tin tài khoản
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={styles.userDropdownItem}
                                    onClick={() => handleNavigateAccount("/tai-khoan/bai-viet-da-luu")}
                                >
                                    Bài viết đã lưu
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={styles.userDropdownItem}
                                    onClick={() => handleNavigateAccount("/tai-khoan/tac-gia-dang-theo-doi")}
                                >
                                    Tác giả đang theo dõi
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={styles.userDropdownItem}
                                    onClick={() => handleNavigateAccount("/tai-khoan/lich-su-binh-luan")}
                                >
                                    Lịch sử bình luận
                                </button>
                                <div className={styles.userDropdownDivider} />
                                <button
                                    type="button"
                                    role="menuitem"
                                    className={`${styles.userDropdownItem} ${styles.userDropdownLogout}`}
                                    onClick={handleLogout}
                                >
                                    Đăng xuất
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <button
                        type="button"
                        className={styles.loginButton}
                        onClick={openAuthModal}
                        aria-label="Đăng nhập"
                    >
                        <FiUser />
                        <span>Đăng nhập</span>
                    </button>
                )}

                <div className={styles.searchWrapper} ref={searchRef}>
                    <button className={styles.searchButton}
                            onClick={() => setIsSearchOpen((open) => !open)}
                            aria-label="Tìm kiếm"
                            aria-expanded={isSearchOpen}>
                    {isSearchOpen ? <FiX /> : <FiSearch />}
                </button>

                {isSearchOpen && (
                    <form className={styles.searchPopup} onSubmit={handleSearch}>
                        <input type="search"
                               placeholder="Nhập nội dung cần tìm..."
                               aria-label="Tìm kiếm bài viết"
                               value={keyword}
                               onChange={(e) => setKeyword(e.target.value)}
                               autoFocus />
                        <button type="submit"><FiSearch /></button>
                    </form>
                )}
            </div>

            <ThemeToggle />
        </div>
</div>
</div>
            {/* Thanh danh mục */}
            <Navbar />
            {isAuthOpen && (
                <AuthModal onClose={closeAuthModal} />
            )}
        </header>
    );
}

export default Header;

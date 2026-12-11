import { useEffect, useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiSearch, FiUser, FiX } from "react-icons/fi";
import ThemeToggle from "../../ui/ThemeToggle/index";
import Navbar from "../Navbar/index";
import styles from "./Header.module.css";
import WeatherWidget from "./WeatherWidget";

const DTINEWS_URL = "https://dtinews.dantri.com.vn";
const NOIVU_URL = "https://noivuxahoi.dantri.com.vn";

function Header() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();
    const [keyword, setKeyword] = useState("");
    useEffect(() => {
        if (!isSearchOpen) return;

        function handleClickOut(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsSearchOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOut);
        return () => {
            document.removeEventListener("mousedown", handleClickOut);
        };
    }, [isSearchOpen]);
    function handleSearch(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const searchValue = keyword.trim();

        if (!searchValue) return;
        setIsSearchOpen(false);
        navigate(
            `/search?q=${encodeURIComponent(searchValue)}`
        );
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

            {/* KHỐI PHẢI: Đăng nhập + kính lúp + theme */}
            <div className={styles.actions}>
                <button className={styles.loginButton}>
                    <FiUser /> <span>Đăng nhập</span>
                </button>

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
        </header>
    );
}

export default Header;

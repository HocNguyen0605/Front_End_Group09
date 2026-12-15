import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { FiBookmark, FiLogOut, FiMessageCircle, FiUser, FiUsers } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import AccountInfoSection from "./components/AccountInfoSection";
import CommentsHistorySection from "./components/CommentsHistorySection";
import FollowedAuthorsSection from "./components/FollowedAuthorsSection";
import SavedArticlesSection from "./components/SavedArticlesSection";
import styles from "./Account.module.css";

type AccountTab =
    | "thong-tin"
    | "bai-viet-da-luu"
    | "tac-gia-dang-theo-doi"
    | "lich-su-binh-luan";

const VALID_TABS: AccountTab[] = [
    "thong-tin",
    "bai-viet-da-luu",
    "tac-gia-dang-theo-doi",
    "lich-su-binh-luan",
];
function isValidTab(value: string | undefined): value is AccountTab {
    return Boolean(value && VALID_TABS.includes(value as AccountTab));
}
function AccountPage() {
    const { tab } = useParams<{ tab?: string }>();
    const navigate = useNavigate();
    const { user, logout, openAuthModal } = useAuth();
    if (!tab) {
        return <Navigate to="/tai-khoan/thong-tin" replace />;
    }
    if (!isValidTab(tab)) {
        return <Navigate to="/tai-khoan/thong-tin" replace />;
    }
    if (!user) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.emptyState}>
                        <h1 className={styles.emptyTitle}>
                            Vui lòng đăng nhập để xem thông tin tài khoản
                        </h1>
                        <button
                            type="button"
                            className={styles.primaryBtn}
                            onClick={openAuthModal}
                        >
                            Đăng nhập ngay
                        </button>
                    </div>
                </div>
            </main>
        );
    }

    function handleLogout() {
        logout();
        navigate("/");
    }
    const navItems: { key: AccountTab; label: string; icon: typeof FiUser }[] = [
        { key: "thong-tin", label: "Thông tin tài khoản", icon: FiUser },
        { key: "bai-viet-da-luu", label: "Bài viết đã lưu", icon: FiBookmark },
        { key: "tac-gia-dang-theo-doi", label: "Tác giả đang theo dõi", icon: FiUsers },
        { key: "lich-su-binh-luan", label: "Lịch sử bình luận", icon: FiMessageCircle },
    ];
    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <div className={styles.layout}>
                    <aside className={styles.sidebar} aria-label="Menu tài khoản">
                        <nav className={styles.navList}>
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = tab === item.key;

                                return (
                                    <Link
                                        key={item.key}
                                        to={`/tai-khoan/${item.key}`}
                                        className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                                        aria-current={isActive ? "page" : undefined}
                                    >
                                        <Icon />
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className={styles.sidebarDivider} />

                        <button
                            type="button"
                            className={`${styles.navItem} ${styles.logoutButton}`}
                            onClick={handleLogout}
                        >
                            <FiLogOut />
                            <span>Đăng xuất</span>
                        </button>
                    </aside>
                    <div className={styles.content}>
                        {tab === "thong-tin" && <AccountInfoSection />}
                        {tab === "bai-viet-da-luu" && <SavedArticlesSection />}
                        {tab === "tac-gia-dang-theo-doi" && <FollowedAuthorsSection />}
                        {tab === "lich-su-binh-luan" && <CommentsHistorySection />}
                    </div>
                </div>
            </div>
        </main>
    );
}

export default AccountPage;

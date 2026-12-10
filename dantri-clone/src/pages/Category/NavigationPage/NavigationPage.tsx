
import { useState } from "react";
import {FiChevronLeft, FiChevronRight,} from "react-icons/fi";
import styles from "./NavigationPage.module.css";

interface NavigationPageProps {
    initialPage?: number;
    totalPages?: number;
    currentPage?: number;
    onPageChange?: (page: number) => void;
}
function NavigationPage({ initialPage = 4, totalPages = 5, currentPage, onPageChange }: NavigationPageProps) {
    const [selectedPage, setSelectedPage] = useState(initialPage);
    const activePage = currentPage ?? selectedPage;
    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages || page === activePage) {
            return;
        }
        setSelectedPage(page);
        onPageChange?.(page);
    };

    const pages = Array.from(
        { length: totalPages },
        (_, index) => index + 1
    );

    if (totalPages <= 0) {
        return null;
    }
    return (
        <nav className={styles.pagination} aria-label="Phân trang bài viết">
            {/* Nút trang trước */}
            <button
                type="button"
                className={styles.arrow}
                onClick={() => handlePageChange(activePage - 1)}
                disabled={activePage <= 1}
                aria-label="Trang trước"
            >
                <FiChevronLeft />
            </button>
            {/* Các số trang */}
            <div className={styles.pageNumbers}>
                {pages.map((page) => (
                    <button
                        key={page}
                        type="button"
                        className={`${styles.pageButton} ${activePage === page ? styles.active : ""}`}
                        onClick={() => handlePageChange(page)}
                        aria-current={activePage === page ? "page" : undefined}
                    >
                        {page}
                    </button>
                ))}
            </div>
            {/* Nút trang sau */}
            <button
                type="button"
                className={styles.arrow}
                onClick={() => handlePageChange(activePage + 1)}
                disabled={activePage >= totalPages}
                aria-label="Trang sau"
            >
                <FiChevronRight />
            </button>
        </nav>
    );
}

export default NavigationPage;

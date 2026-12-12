
import { useEffect, useState } from "react";
import { FiArrowUp } from "react-icons/fi";
import styles from "./BackToTop.module.css";

const SHOW_AFTER = 400;

function BackToTop() {
    const [isVisible, setIsVisible] = useState(
        () => window.scrollY > SHOW_AFTER
    );

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY > SHOW_AFTER);
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const handleScrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    if (!isVisible) {
        return null;
    }

    return (
        <button
            type="button"
            data-back-to-top="true"
            className={styles.backToTop}
            onClick={handleScrollToTop}
            aria-label="Cuộn lên đầu trang"
            title="Lên đầu trang"
        >
            <FiArrowUp aria-hidden="true" />
        </button>
    );
}

export default BackToTop;

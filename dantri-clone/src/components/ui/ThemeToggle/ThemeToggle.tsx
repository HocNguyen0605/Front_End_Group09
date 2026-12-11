import { FiBookOpen, FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../../../hooks/useTheme";
import styles from "./ThemeToggle.module.css";

function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    const label =
        theme === "light"
            ? "Chuyển sang giao diện tối"
            : theme === "dark"
                ? "Chuyển sang chế độ đọc sách"
                : "Chuyển sang giao diện sáng";

    return (
        <button
            type="button"
            className={styles.toggle}
            onClick={toggleTheme}
            aria-label={label}
            title={label}
        >
            {theme === "light" ? (
                <FiMoon />
            ) : theme === "dark" ? (
                <FiBookOpen />
            ) : (
                <FiSun />
            )}
        </button>
    );
}

export default ThemeToggle;
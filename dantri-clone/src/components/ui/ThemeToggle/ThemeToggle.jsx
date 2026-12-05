import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "../../../hooks/useTheme.js";
import styles from "./ThemeToggle.module.css";

function ThemeToggle() {
    const { isDark, toggleTheme } = useTheme();

    const label = isDark
        ? "Chuyển sang giao diện sáng"
        : "Chuyển sang giao diện tối";

    return (
        <button
            type="button"
            className={styles.toggle}
            onClick={toggleTheme}
            aria-label={label}
            title={label}
        >
            {isDark ? <FiSun /> : <FiMoon />}
        </button>
    );
}

export default ThemeToggle;
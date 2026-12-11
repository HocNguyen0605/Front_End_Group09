import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiHome, FiX } from "react-icons/fi";
import { CATEGORIES } from "../../../config/categories.ts";
import styles from "./Navbar.module.css";
import { CgMenuGridO } from "react-icons/cg";

interface OpenState  {
    key: string;
    pathname: string;
    search: string;
}
function getCategoryPath(slug: string) {
    if (slug === "trang-chu") return "/";
    if (slug === "tin-moi-nhat") return "/tin-moi-nhat.htm";
    return `/category/${slug}`;
}
const MAX_VISIBLE_ITEMS = 15;
const ALL_MENU_CATEGORIES = CATEGORIES.filter(
    (category) => !["trang-chu", "tin-moi-nhat"].includes(category.slug)
);

function Navbar() {
    const [openCategory, setOpenCategory] = useState<OpenState  | null>(null);
    const [allMenu, setAllMenu] = useState<OpenState | null>(null);
    const location = useLocation();

    const isSameLocation = (state: OpenState | null) =>
        state?.pathname === location.pathname && state?.search === location.search;

    const isAllMenuOpen = isSameLocation(allMenu);

    const handleOpenMenu = (slug: string | null) => {
        if (!slug) {
            setOpenCategory(null);
            return;
        }
        setOpenCategory({
            key: slug,
            pathname: location.pathname,
            search: location.search,
        });
    };

    const toggleAllMenu = () => {
        setOpenCategory(null);
        setAllMenu(
            isAllMenuOpen? null: {
                key: "all",
                pathname: location.pathname,
                search: location.search }
        );
    };
    const visibleCategories = CATEGORIES.slice(0, MAX_VISIBLE_ITEMS);
    return (
        <nav className={styles.navbar} aria-label="Danh mục chính">
            <div className={styles.container}>
                <div className={styles.bar}>
                    <ul className={styles.list}>
                        {visibleCategories.map((category) => {
                            const children = category.children ?? [];
                            const hasChildren = children.length > 0;
                            const isHome = category.slug === "trang-chu";
                            const isOpen =
                                !isAllMenuOpen &&
                                openCategory?.key === category.slug &&
                                isSameLocation(openCategory);

                            return (
                                <li key={category.slug} className={styles.item} onMouseEnter={() =>
                                    handleOpenMenu(hasChildren ? category.slug : null)
                                    }
                                    onMouseLeave={() => handleOpenMenu(null)}
                                    onFocus={() => {if (hasChildren) {handleOpenMenu(category.slug);
                                        }
                                    }}
                                    onBlur={(event) => {
                                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                                            handleOpenMenu(null);
                                        }
                                    }}
                                >
                                    <NavLink
                                        to={getCategoryPath(category.slug)}
                                        end={category.slug === "trang-chu" || category.slug === "tin-moi-nhat"}
                                        aria-expanded={hasChildren ? isOpen : undefined}
                                        aria-label={isHome ? category.name : undefined}
                                        aria-haspopup={hasChildren ? "true" : undefined}
                                        className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}
                                        onClick={() => handleOpenMenu(null)}
                                    >
                                        {isHome ? <FiHome aria-hidden="true" /> : category.name}
                                    </NavLink>

                                    {hasChildren && (
                                        <ul className={`${styles.subMenu} ${isOpen ? styles.subMenuOpen : ""}`}
                                            aria-hidden={!isOpen}
                                        >
                                            {children.map((child) => (
                                                <li key={child.slug} className={styles.subMenuItem}
                                                >
                                                    <NavLink
                                                        to={`/category/${category.slug}?subcategory=${child.slug}`}
                                                        className={styles.subMenuLink}
                                                        tabIndex={isOpen ? 0 : -1}
                                                        onClick={() => handleOpenMenu(null)}
                                                    >
                                                        {child.name}
                                                    </NavLink>
                                                </li>
                                            ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })}
                </ul>
                <button
                    type="button"
                    className={`${styles.allButton} ${isAllMenuOpen ? styles.allButtonOpen : ""}`}
                    aria-label={isAllMenuOpen ? "Đóng mục lục" : "Xem toàn bộ mục lục"}
                    aria-expanded={isAllMenuOpen}
                    aria-controls="all-categories"
                    onClick={toggleAllMenu}
                >
                    {isAllMenuOpen ? <FiX /> : <CgMenuGridO />}
                </button>
            </div>
            </div>
    {isAllMenuOpen && (
        <div id="all-categories" className={styles.allMenu}>
            <div className={`${styles.container} ${styles.allGrid}`}>
                {ALL_MENU_CATEGORIES.map((category) => (
                    <div key={category.slug} className={styles.allColumn}>
                        <NavLink
                            to={getCategoryPath(category.slug)}
                            end={category.slug === "trang-chu" || category.slug === "tin-moi-nhat"}
                            className={({ isActive }) =>
                                `${styles.allTitle} ${isActive ? styles.allTitleActive : ""}`
                            }
                            onClick={() => setAllMenu(null)}
                        >
                            {category.name}
                        </NavLink>

                        {(category.children ?? []).length > 0 && (
                            <ul className={styles.allChildren}>
                                {category.children!.map((child) => (
                                    <li key={child.slug}>
                                        <NavLink
                                            to={`/category/${category.slug}?subcategory=${child.slug}`}
                                            className={styles.allChildLink}
                                            onClick={() => setAllMenu(null)}
                                        >
                                            {child.name}
                                        </NavLink>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )}
</nav>
);
}

export default Navbar;

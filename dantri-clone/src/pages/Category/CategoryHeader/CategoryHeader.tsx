import { Link, useSearchParams } from "react-router-dom";
import styles from "./CategoryHeader.module.css";
import type { Category } from "../../../config/categories";

interface CategoryHeaderProps {
    category: Category;
    defaultFirstChild?: boolean;
}

function CategoryHeader({category, defaultFirstChild = false}: CategoryHeaderProps){
    const [searchParams] = useSearchParams();
    const eventTopics = category.eventTopics ?? [];
    const children = category.children ?? [];
    const requestedSubcategory  = searchParams.get("subcategory");
    const activeSubcategory = requestedSubcategory || ( defaultFirstChild ? children[0]?.slug : null);

    return(
        <header className={styles.header}>
            <div className={styles.titleRow}>
                <h1 className={styles.title}>{category.name}</h1>

                {eventTopics?.length > 0 && (
                    <div className={styles.eventTopics}>
                        <span className={styles.eventLabel}>Dòng sự kiện: </span>
                        {eventTopics.map((topic, index) => (
                            <span key={`${topic}-${index}`} className={styles.eventTag}>
                                {topic}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {children?.length > 0 && (
                <nav className={styles.subcategoryNav} aria-label="Danh mục con">
                    {children.map((child) => {
                        const isActive = activeSubcategory  === child.slug;

                        return(
                            <Link
                                key={child.slug}
                                to={`/category/${category.slug}?subcategory=${child.slug}`}
                                className={`${styles.subcategoryLink} ${isActive ? styles.active : ""}`}
                            >
                                {child.name}
                            </Link>
                        );
                    })}
                </nav>
            )}
        </header>
    );
}

export default CategoryHeader;
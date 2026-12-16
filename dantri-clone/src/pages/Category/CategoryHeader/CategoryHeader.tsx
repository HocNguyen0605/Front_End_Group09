import { Link, useSearchParams } from "react-router-dom";
import styles from "./CategoryHeader.module.css";
import type { Category } from "../../../config/categories";
import { useFetchCategoryEvents } from "../../../hooks/useFetchCategoryEvents";

interface CategoryHeaderProps {
    category: Category;
    defaultFirstChild?: boolean;
}

function CategoryHeader({category, defaultFirstChild = false}: CategoryHeaderProps) {
    const [searchParams] = useSearchParams();
    const children = category.children ?? [];
    const staticEventTopics = category.eventTopics ?? [];
    const eventCategorySlug = children.length > 0 ? category.slug : undefined;
    const { events } = useFetchCategoryEvents(eventCategorySlug);
    const requestedSubcategory = searchParams.get("subcategory");
    const activeSubcategory = requestedSubcategory || (defaultFirstChild ? children[0]?.slug : null);
    const hasEventTopics =events.length > 0 || staticEventTopics.length > 0;

    return (
        <header className={styles.header}>
            <div className={styles.titleRow}>
                <h1 className={styles.title}>{category.name}</h1>
                {hasEventTopics && (
                    <div className={styles.eventTopics}>
                        <span className={styles.eventLabel}>
                            Dòng sự kiện:
                        </span>
                        {events.length > 0
                            ? events.map((event) => (
                                <a key={event.url} href={event.url} className={styles.eventTag}>
                                    {event.title}
                                </a>
                            ))
                            : staticEventTopics.map((topic, index) => (
                                <span key={`${topic}-${index}`} className={styles.eventTag}>
                                    {topic}
                                </span>
                            ))}
                    </div>
                )}
            </div>

            {children.length > 0 && (
                <nav className={styles.subcategoryNav} aria-label="Danh mục con">
                    {children.map((child) => {
                        const isActive = activeSubcategory === child.slug;
                        return (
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

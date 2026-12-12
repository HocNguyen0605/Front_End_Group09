import ArticleCard from "../../../components/article/ArticleCard";
import type { Article } from "../../../types/article";
import type { Category } from "../../../config/categories";
import styles from "./SubcategoryHighlights.module.css";

interface SubcategoryHighlightsProps {
    category: Category;
    articles: Article[];
}

function SubcategoryHighlights({ category, articles }: SubcategoryHighlightsProps) {
    const children = category.children ?? [];

    if (children.length === 0) {
        return null;
    }
    return (
        <section className={styles.grid}>
            {children.map((child, index) => {
                const startIndex = index * 4;
                const childArticles = articles.slice(startIndex, startIndex + 4);
                const mainArticle = childArticles[0];
                const otherArticles = childArticles.slice(1, 4);

                return (
                    <section key={child.slug} className={styles.item}>
                        <h2 className={styles.heading}>{child.name}</h2>
                        {mainArticle && (
                            <div className={styles.mainArticle}>
                                <ArticleCard article={mainArticle} variant="large" showDescription={false} context="category"/>
                            </div>
                        )}
                        {otherArticles.length > 0 && (
                            <div className={styles.otherArticles}>
                                {otherArticles.map((article) => (
                                    <ArticleCard key={article.id} article={article} variant="split" context="category"/>
                                ))}
                            </div>
                        )}
                        {childArticles.length === 0 && (
                            <p className={styles.empty}>
                                Chưa có bài viết trong nguồn RSS hiện tại.
                            </p>
                        )}
                    </section>
                );
            })}
        </section>
    );
}

export default SubcategoryHighlights;

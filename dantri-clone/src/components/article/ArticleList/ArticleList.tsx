import ArticleCard from "../ArticleCard";
import styles from "./ArticleList.module.css";
import type { Article, ArticleLayout, ArticleVariant } from "../../../types/article";

interface ArticleListProps {
    articles: Article[];
    variant?: ArticleVariant;
    layout?: ArticleLayout;
    emptyText?: string;
}

function ArticleList({
                         articles,
                         variant = "horizontal",
                         layout = "stack",
                         emptyText = "Chưa có bài viết.",
                     }: ArticleListProps) {
    if (!articles || articles.length === 0) {
        return <p className={styles.empty}>{emptyText}</p>;
    }

    return (
        <div className={`${styles.list} ${styles[layout]}`}>
            {articles.map((article) => (
                <ArticleCard key={article.id} article={article} variant={variant} />
            ))}
        </div>
    );
}

export default ArticleList;
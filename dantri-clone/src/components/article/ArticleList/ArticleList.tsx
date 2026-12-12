import ArticleCard from "../ArticleCard";
import styles from "./ArticleList.module.css";
import type { Article, ArticleLayout, ArticleVariant } from "../../../types/article";

interface ArticleListProps {
    articles: Article[];
    variant?: ArticleVariant;
    layout?: ArticleLayout;
    emptyText?: string;
    context?: "category" | "featured-bottom";
}

function ArticleList({
                         articles,
                         variant = "horizontal",
                         layout = "stack",
                         emptyText = "Chưa có bài viết.",
                         context
                     }: ArticleListProps) {

                        console.log(
                            "[ArticleList runtime]",
                            JSON.stringify({
                                modulePath: import.meta.url,
                                context: context ?? "undefined",
                                variant,
                                layout,
                                articleCount: articles.length,
                                articleTitles: articles.map(article => article.title)
                            })
                        );
    if (!articles || articles.length === 0) {
        return <p className={styles.empty}>{emptyText}</p>;
    }

    return (
        <div className={`${styles.list} ${styles[layout]}`}>
            {articles.map((article) => (
                <ArticleCard key={article.id} article={article} variant={variant} context={context} />
            ))}
        </div>
    );
}

export default ArticleList;
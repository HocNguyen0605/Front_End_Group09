import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getCategoriesReadToday } from "../../../services/readingLogService";
import { getRecommendedCategories } from "../../../services/recommendationService";
import type { Article } from "../../../types/article";
import detailStyles from "../ArticleDetail.module.css";
import styles from "./RecommendedArticles.module.css";

interface RecommendedArticlesProps {
    currentArticle: Article;
    articles: Article[];
}

const MAX_ITEMS = 5;
const PER_CATEGORY = 2;

interface Suggestion {
    article: Article;
    reason: string;
}

const sameArticle = (a: Article, b: Article) =>
    a.id === b.id || a.sourceUrl === b.sourceUrl;

function RecommendedArticles({ currentArticle, articles }: RecommendedArticlesProps) {
    const suggestions = useMemo<Suggestion[]>(() => {
        const readToday = getCategoriesReadToday();
        readToday.add(currentArticle.feedCategory);

        const newest = (category: string) =>
            articles
                .filter((item) => item.feedCategory === category && !sameArticle(item, currentArticle))
                .sort((a, b) => (Number(b.publishedAt) || 0) - (Number(a.publishedAt) || 0))
                .slice(0, PER_CATEGORY);

        // Lấy bài mới nhất của các chuyên mục được gợi ý
        const result: Suggestion[] = [];
        for (const rec of getRecommendedCategories(readToday)) {
            for (const article of newest(rec.category)) {
                result.push({ article, reason: `Vì bạn quan tâm ${rec.because.join(", ")}` });
            }
        }

        // Xử lý chưa có luật phù hợp
        if (result.length === 0) {
            for (const article of newest(currentArticle.feedCategory)) {
                result.push({ article, reason: "Cùng chuyên mục" });
            }
        }

        return result.slice(0, MAX_ITEMS);
    }, [currentArticle, articles]);

    if (suggestions.length === 0) return null;

    return (
        <section
            className={`${detailStyles.latestNews} ${styles.wrapper}`}
            aria-labelledby="recommended-title"
        >
            <h2 id="recommended-title" className={detailStyles.latestNewsTitle}>
                Có thể bạn quan tâm
            </h2>
            <ol className={detailStyles.latestNewsList}>
                {suggestions.map(({ article, reason }, index) => (
                    <li key={article.id || article.sourceUrl} className={detailStyles.latestNewsItem}>
                        <span className={detailStyles.latestNewsNumber}>{index + 1}.</span>
                        <Link
                            to={`/article/${encodeURIComponent(article.id || article.sourceUrl)}`}
                            state={{ article }}
                            className={detailStyles.latestArticleLink}
                        >
                            <span className={detailStyles.latestArticleTitle}>
                                {article.title}
                                <span className={styles.reason}>
                                    {article.feedCategory} · {reason}
                                </span>
                            </span>
                            {article.imageUrl && (
                                <img
                                    src={article.imageUrl}
                                    alt=""
                                    loading="lazy"
                                    className={detailStyles.latestArticleImage}
                                />
                            )}
                        </Link>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export default RecommendedArticles;
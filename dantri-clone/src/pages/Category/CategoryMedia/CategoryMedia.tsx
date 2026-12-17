import { Link } from "react-router-dom";
import { useFetchRss } from "../../../hooks/useFetchRss";
import type { Article } from "../../../types/article";
import styles from "./CategoryMedia.module.css";

const DT360_RSS_URL = "https://dantri.com.vn/rss/dt360.rss";
const MEDIA_ARTICLE_COUNT = 5;

function getArticlePath(article: Article): string {
    const articleId = article.id || article.sourceUrl;

    return `/article/${encodeURIComponent(articleId)}`;
}

function formatPublishedAt(value: Article["publishedAt"]): string {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    }).format(date);
}

function CategoryMedia() {
    const { articles, loading, error } = useFetchRss(DT360_RSS_URL);
    const mediaArticles = articles.filter((article) => article.title && article.sourceUrl).slice(0, MEDIA_ARTICLE_COUNT);
    const mainArticle = mediaArticles[0];
    const sideArticles = mediaArticles.slice(1);

    return (
        <section className={styles.section} aria-labelledby="category-media-title">
            <div className={styles.header}>
                <h2 id="category-media-title" className={styles.heading}>MEDIA</h2>
                <span className={styles.subtitle}>Cập nhật từ DT360</span>
            </div>
            {loading && (
                <p className={styles.message}>
                    Đang tải nội dung MEDIA...
                </p>
            )}
            {!loading && error && (
                <p className={styles.message} role="alert">
                    Không thể tải nội dung MEDIA lúc này.
                </p>
            )}
            {!loading && !error && mediaArticles.length === 0 && (
                <p className={styles.message}>
                    Chưa có nội dung MEDIA.
                </p>
            )}
            {!loading && !error && mainArticle && (
                <div className={styles.content}>
                    {/* Nội dung nổi bật */}
                    <article className={styles.featured}>
                        <Link to={getArticlePath(mainArticle)} state={{ article: mainArticle }} className={styles.featuredLink}>
                            <div className={styles.featuredThumbnail}>
                                {mainArticle.imageUrl ? (
                                    <img src={mainArticle.imageUrl} alt={mainArticle.title} loading="lazy"/>
                                ) : (
                                    <div className={styles.imageFallback}>
                                        MEDIA
                                    </div>
                                )}
                            </div>
                            <div className={styles.featuredBody}>
                                <h3 className={styles.featuredTitle}>
                                    {mainArticle.title}
                                </h3>
                                {mainArticle.description && (
                                    <p className={styles.featuredDescription}>
                                        {mainArticle.description}
                                    </p>
                                )}
                                {mainArticle.publishedAt > 0 && (
                                    <time className={styles.publishDate}>
                                        {formatPublishedAt(mainArticle.publishedAt)}
                                    </time>
                                )}
                            </div>
                        </Link>
                    </article>

                    {/*Nd bên phải*/}
                    <div className={styles.sideList}>
                        {sideArticles.map((article) => (
                            <article key={article.id || article.sourceUrl} className={styles.sideItem}>
                                <Link to={getArticlePath(article)} state={{ article }} className={styles.sideThumbnail} aria-label={article.title}>
                                    {article.imageUrl ? (
                                        <img src={article.imageUrl} alt={article.title} loading="lazy"/>
                                    ) : (
                                        <div className={styles.imageFallback}>
                                            MEDIA
                                        </div>
                                    )}
                                </Link>
                                <div className={styles.sideBody}>
                                    <Link to={getArticlePath(article)} state={{ article }} className={styles.sideTitle}>
                                        {article.title}
                                    </Link>
                                    {article.publishedAt > 0 && (
                                        <time className={styles.publishDate}>
                                            {formatPublishedAt(
                                                article.publishedAt
                                            )}
                                        </time>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}

export default CategoryMedia;
import { useState } from "react";
import { Link } from "react-router-dom";
import { BsBookmarkCheckFill } from "react-icons/bs";
import { FiShare2 } from "react-icons/fi";
import { useLocalStorage } from "../../../hooks/useLocalStorage";
import type { Article } from "../../../types/article";
import { formatDate } from "../../../utils/formatDate";
import styles from "../Account.module.css";

function SavedArticlesSection() {
    const [savedArticles, setSavedArticles] = useLocalStorage<Article[]>("savedArticles", []);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    function handleRemoveSaved(articleId: string) {
        setSavedArticles((current) =>
            current.filter((item) => item.id !== articleId)
        );
    }
    async function handleShare(article: Article) {
        const articleId = article.id || article.sourceUrl;
        const shareUrl = `${window.location.origin}/article/${encodeURIComponent(articleId)}`;
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopiedId(articleId);
            window.setTimeout(() => {
                setCopiedId((current) => (current === articleId ? null : current));
            }, 2000);
        } catch {
            
        }
    }
    return (
        <section aria-labelledby="saved-articles-heading">
            <h1 id="saved-articles-heading" className={styles.pageTitle}>
                Bài viết đã lưu
            </h1>

            {savedArticles.length === 0 ? (
                <div className={styles.emptyState}>
                    <h2 className={styles.emptyTitle}>Chưa có bài viết nào được lưu</h2>
                    <Link to="/" className={styles.primaryBtn}>
                        Khám phá tin tức
                    </Link>
                </div>
            ) : (
                <div className={styles.savedList}>
                    {savedArticles.map((article) => {
                        const articleId = article.id || article.sourceUrl;
                        const detailPath = `/article/${encodeURIComponent(articleId)}`;
                        const publishedLabel = formatDate(article.publishedAt);
                        const metaText = [article.feedCategory || "Tin tức", publishedLabel]
                            .filter(Boolean)
                            .join(" - ");

                        return (
                            <article key={articleId} className={styles.savedItem}>
                                <Link
                                    to={detailPath}
                                    state={{ article }}
                                    className={styles.savedThumbLink}
                                    aria-label={article.title}
                                >
                                    {article.imageUrl ? (
                                        <img
                                            src={article.imageUrl}
                                            alt={article.title}
                                            className={styles.savedThumb}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <span className={styles.savedThumbFallback}>
                                            Không có ảnh
                                        </span>
                                    )}
                                </Link>

                                <div className={styles.savedBody}>
                                    <h2 className={styles.savedTitle}>
                                        <Link to={detailPath} state={{ article }}>
                                            {article.title}
                                        </Link>
                                    </h2>

                                    <div className={styles.savedFooter}>
                                        <span className={styles.savedMeta}>
                                            {metaText}
                                            {copiedId === articleId && " • Đã sao chép liên kết"}
                                        </span>

                                        <div className={styles.savedActions}>
                                            <button
                                                type="button"
                                                className={styles.iconActionBtn}
                                                onClick={() => handleShare(article)}
                                                aria-label="Chia sẻ bài viết"
                                                title="Sao chép liên kết"
                                            >
                                                <FiShare2 />
                                            </button>
                                            <button
                                                type="button"
                                                className={`${styles.iconActionBtn} ${styles.savedBookmarkBtn}`}
                                                onClick={() => handleRemoveSaved(article.id)}
                                                aria-label="Bỏ lưu bài viết"
                                                title="Bỏ lưu bài viết"
                                            >
                                                <BsBookmarkCheckFill />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default SavedArticlesSection;

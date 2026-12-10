import styles from "./ArticleCard.module.css";
import { Link } from "react-router-dom";
import type { Article, ArticleVariant } from "../../../types/article";

interface ArticleCardProps {
    article: Article;
    variant?: ArticleVariant;
}
function ArticleCard({ article, variant = "horizontal" }:ArticleCardProps) {
    const {
        title,
        description,
        imageUrl,
        feedCategory
    } = article;

    //  id và đường dẫn cho trang chi tiết
    const articleId = article.id || article.sourceUrl;
    const detailPath = `/article/${encodeURIComponent(articleId)}`;

    return (
        <article className={`${styles.card} ${styles[variant]}`}>
            {/* Ảnh bài viết */}
            {imageUrl && (
                <Link
                    to={detailPath}
                    state={{ article }}
                    className={styles.thumb}
                    aria-label={`Xem bài viết: ${title}`}
                >
                    <img
                        src={imageUrl}
                        alt={title}
                        loading="lazy"
                    />
                </Link>
            )}

            <div className={styles.body}>
                {/*Category */}
                {variant === "hotNews" && feedCategory && (
                    <span className={styles.category}>{feedCategory}</span>
                )}

                {/* Tiêu đề */}
                <h3 className={styles.title}>
                    <Link
                        to={detailPath}
                        state={{ article }}
                    >
                        {title}
                    </Link>
                </h3>
                {/* Mô tả */}
                {variant === "large"  && description && (
                    <p className={styles.desc}> {description}</p>
                )}
                {variant === "part"  && description && (
                    <p className={styles.desc}> {description}</p>
                )}
                {variant === "subTopic"  && description && (
                    <p className={styles.desc}> {description}</p>
                )}

            </div>
        </article>
    );
}

export default ArticleCard;
import styles from "./ArticleCard.module.css";
import { Link } from "react-router-dom";
import type { Article, ArticleVariant } from "../../../types/article";

interface ArticleCardProps {
    article: Article;
    variant?: ArticleVariant;
    showDescription?: boolean;
    context?: "category";
}

function ArticleCard({ article, variant = "horizontal", showDescription, context }:ArticleCardProps) {
    const {
        title,
        description,
        imageUrl,
        feedCategory
    } = article;
    //  id và đường dẫn cho trang chi tiết
    const articleId = article.id || article.sourceUrl;
    const detailPath = `/article/${encodeURIComponent(articleId)}`;
    const shouldShowDescription =
        showDescription ??
        ["large", "part", "subTopic", "horizontal"].includes(variant);

     if (variant === "large" || variant === "split") {
    console.log(
        "[ArticleCard runtime]",
        JSON.stringify({
            articleTitle: article.title,
            variant,
            context: context ?? "undefined"
        })
    );
    } 

    return (
        <article
            data-debug-context={context ?? "undefined"}
            data-debug-category-class={styles.categoryCard ?? "undefined"}
            className={`${styles.card} ${styles[variant]} ${context === "category" ? styles.categoryCard : ""}`}
        >   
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
                {shouldShowDescription && description && (
                    <p className={styles.desc}>
                        {description}
                    </p>
                )}
                {/* Dùng showDescription={false} khi không muốn show description của thẻ */}
            </div>
        </article>
    );
}

export default ArticleCard;
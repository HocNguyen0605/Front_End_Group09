import { Link } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import { useLocalStorage } from "../../../hooks/useLocalStorage";
import type { ArticleComment } from "../../../types/comment";
import { formatDateTime } from "../../../utils/formatDate";
import styles from "../Account.module.css";

function isArticleComment(value: unknown): value is ArticleComment {
    if (!value || typeof value !== "object") return false;
    const comment = value as Partial<ArticleComment>;
    return (
        typeof comment.id === "string" &&
        typeof comment.articleKey === "string" &&
        typeof comment.authorName === "string" &&
        typeof comment.content === "string" &&
        typeof comment.createdAt === "string"
    );
}

function CommentsHistorySection() {
    const { user } = useAuth();
    const [storedComments] = useLocalStorage<ArticleComment[]>("articleComments", []);
    const comments = Array.isArray(storedComments)
        ? storedComments.filter(isArticleComment)
        : [];
    const userComments = user
        ? comments
            .filter((comment) =>
                comment.authorEmail
                    ? comment.authorEmail.toLowerCase() === user.email.toLowerCase()
                    : comment.authorName === user.name
            )
            .sort(
                (first, second) =>
                    new Date(second.createdAt).getTime() -
                    new Date(first.createdAt).getTime()
            )
        : [];

    return (
        <section aria-labelledby="comment-history-heading">
            <h1 id="comment-history-heading" className={styles.pageTitle}>
                Lịch sử bình luận
            </h1>

            {userComments.length === 0 ? (
                <div className={styles.emptyState}>
                    <h2 className={styles.emptyTitle}>Bạn chưa có bình luận nào</h2>
                    <Link to="/" className={styles.primaryBtn}>
                        Khám phá tin tức
                    </Link>
                </div>
            ) : (
                <ol className={styles.commentHistoryList}>
                    {userComments.map((comment) => (
                        <li key={comment.id} className={styles.commentHistoryItem}>
                            <div className={styles.commentHistoryMeta}>
                                <time dateTime={comment.createdAt}>
                                    {formatDateTime(comment.createdAt)}
                                </time>
                                <Link
                                    to={`/article/${encodeURIComponent(comment.articleKey)}`}
                                >
                                    Xem bài viết
                                </Link>
                            </div>
                            <p className={styles.commentHistoryContent}>
                                {comment.content}
                            </p>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}

export default CommentsHistorySection;

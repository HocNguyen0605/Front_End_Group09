import styles from "./AISummaryPopover.module.css";

interface AISummaryPopoverProps {
    title: string;
    summary: string;
    loading: boolean;
    error: string | null;
    onClose: () => void;
    onRetry: () => void;
}

function AISummaryPopover({
    title,
    summary,
    loading,
    error,
    onClose,
    onRetry,
}: AISummaryPopoverProps) {
    return (
        <section className={styles.popover} aria-label="Tóm tắt bài báo bằng AI">
            <div className={styles.header}>
                <div className={styles.headerTitle}>
                    <span className={styles.icon}>✦</span>
                    <h2>Tóm tắt bằng AI</h2>
                </div>
                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={onClose}
                    aria-label="Đóng bảng tóm tắt"
                >
                    x
                </button>
            </div>

            <div className={styles.content}>
                <h3 className={styles.articleTitle}>{title}</h3>
                {loading && (
                    <div className={styles.loading}>
                        <span className={styles.spinner}></span>
                        <p>AI đang phân tích nội dung bài báo...</p>
                    </div>
                )}
                {!loading && error && (
                    <div className={styles.error}>
                        <p>{error}</p>
                        <button type="button" onClick={onRetry}>
                            Thử lại
                        </button>
                    </div>
                )}
                {!loading && !error && summary && (
                    <div className={styles.summary}>
                        {summary.split("\n").filter(Boolean).map((line, index) => (
                            <p key={index}>{line}</p>
                        ))}
                    </div>
                )}
            </div>
            <div className={styles.footer}>
                <span>✦ Nội dung được tạo bởi AI</span>
            </div>
        </section>
    );
}

export default AISummaryPopover;

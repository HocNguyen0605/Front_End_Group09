import { Link, useLocation, useParams } from "react-router-dom";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { useFetchArticleContent } from "../../hooks/useFetchArticleContent";
import { useFetchAllArticles } from "../../hooks/useFetchAllArticles";
import { CATEGORIES } from "../../config/categories";
import { formatDateTime } from "../../utils/formatDate";
import { buildArticleSpeechText } from "../../services/ttsService";
import ArticleAudioPlayer from "./components/ArticleAudioPlayer";
import styles from "./ArticleDetail.module.css";
import type { Article } from "../../types/article";
import { FiBookmark, FiZap, FiColumns, FiChevronDown, FiEdit2, FiTrash2, } from "react-icons/fi";
import { useRef, useState, useEffect} from "react";
import { FaUserSecret } from "react-icons/fa";
import type { FormEvent } from "react";
import { summarizeArticle } from "../../services/aiSummaryService";
import {getCachedSummary, saveCachedSummary} from "../../services/aiSummaryCache";
import AISummaryPopover from "./components/AISummaryPopover";
import BilingualView from "./components/BilingualView";
import { useAuth } from "../../hooks/useAuth";
import {ANONYMOUS_COMMENT_NAME,type ArticleComment,} from "../../types/comment";
import { useReadingTracker } from "../../hooks/useReadingTracker";
import RecommendedArticles from "./components/RecommendedArticles";

interface LocationState {
    article?: Article;
}

function getCommentAvatarInitial(name: string): string {
    return name.trim().charAt(0).toUpperCase() || "U";
}

function isAnonymousNumberMap(value: unknown): value is Record<string, number> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    return Object.values(value).every(
        (number) => Number.isInteger(number) && number >= 1 && number <= 1000
    );
}

function getRandomUnusedAnonymousNumber(
    numbers: Record<string, number>,
    accountKey: string
): number | undefined {
    const assignedNumbers = new Set(
        Object.entries(numbers)
            .filter(([key]) => key !== accountKey)
            .map(([, number]) => number)
    );
    const availableNumbers = Array.from(
        { length: 1000 },
        (_, index) => index + 1
    ).filter((number) => !assignedNumbers.has(number));

    if (availableNumbers.length === 0) return undefined;
    return availableNumbers[Math.floor(Math.random() * availableNumbers.length)];
}

function ArticleDetail() {
    // Lấy ID bài viết trên URL
    const { id } = useParams();
    // Lấy dữ liệu được truyền từ ArticleCard
    const location = useLocation();
    const passedArticle = (location.state as LocationState | null)?.article;
    // Chỉ sử dụng state khi đúng bài viết trên URL
    const articleFromState = passedArticle?.id === id ? passedArticle : null;
    // Nếu đã có dữ liệu thì không cần fetch lại
    // Nếu không có thì lấy RSS để tìm bài viết
    const {
        articles,
        loading,
        error,
    } = useFetchAllArticles();
    // find bài viết theo ID nếu không có Navigation State
    const article =
        articleFromState ||
        articles.find((item) =>
            item.id === id || item.sourceUrl === id
        );
    // lấy nội dung chi tiết
    const {
        data: articleContent,
        loading: contentLoading,
        error: contentError,
    } = useFetchArticleContent(article?.sourceUrl);
    const [savedArticles, setSavedArticles] = useLocalStorage<Article[]>("savedArticles", []);
    const [comments, setComments] = useLocalStorage<ArticleComment[]>("articleComments", []);
    const [anonymousNumbers, setAnonymousNumbers] = useLocalStorage<Record<string, number>>(
        "anonymousCommentNumbers",
        {}
    );
    const [commentText, setCommentText] = useState("");
    const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
    const [editingCommentText, setEditingCommentText] = useState("");
    const [isAnonymousComment, setIsAnonymousComment] = useState(false);
    const [isCommentModeOpen, setIsCommentModeOpen] = useState(false);
    const [commentIdentityError, setCommentIdentityError] = useState("");
    const commentModeRef = useRef<HTMLDivElement>(null);
    const { user, openAuthModal } = useAuth();
    const validAnonymousNumbers = isAnonymousNumberMap(anonymousNumbers)
        ? anonymousNumbers
        : {};
    const anonymousNumber = user
        ? validAnonymousNumbers[user.email.toLowerCase()]
        : undefined;
    const [isBilingual, setIsBilingual] = useState(false);
    const isSaved = article
        ? savedArticles.some((savedArticle) => savedArticle.id === article.id)
        : false;

    //Gọi hook thu thập dữ liệu
    useReadingTracker(article);

    // Tránh hiển thị trùng ảnh giữa RSS và nội dung chi tiết
    const hasInlineImages = articleContent?.content?.some(
        (block) => block.type === "image" && block.imageUrl
    ) ?? false;
    const showHeroImage =
        Boolean(article?.imageUrl) &&
        !contentLoading &&
        !hasInlineImages;
    const [isSummaryOpen, setIsSummaryOpen] = useState(false);
    const [summary, setSummary] = useState("");
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState<string | null>(null);
    const [summaryArticleKey, setSummaryArticleKey] = useState("");
    const summaryRequestId = useRef(0);
    const summaryRequestKey = useRef<string | null>(null);

    useEffect(() => {
        if (!isCommentModeOpen) return;

        function handlePointerDown(event: PointerEvent) {
            if (
                commentModeRef.current &&
                !commentModeRef.current.contains(event.target as Node)
            ) {
                setIsCommentModeOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setIsCommentModeOpen(false);
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isCommentModeOpen]);

    function getOrCreateAnonymousNumber(): number | undefined {
        if (!user) return undefined;

        const accountKey = user.email.toLowerCase();
        const existingNumber = validAnonymousNumbers[accountKey];
        if (existingNumber !== undefined) return existingNumber;

        const newNumber = getRandomUnusedAnonymousNumber(
            validAnonymousNumbers,
            accountKey
        );
        if (newNumber === undefined) return undefined;

        setAnonymousNumbers((currentNumbers) => {
            const numbers = isAnonymousNumberMap(currentNumbers)
                ? currentNumbers
                : {};
            return numbers[accountKey] !== undefined
                ? numbers
                : { ...numbers, [accountKey]: newNumber };
        });
        return newNumber;
    }

    function handleAnonymousModeSelect() {
        if (getOrCreateAnonymousNumber() === undefined) {
            setCommentIdentityError(
                "Đã hết số ẩn danh khả dụng từ 1 đến 1000 trên thiết bị này."
            );
            return;
        }
        setCommentIdentityError("");
        setIsAnonymousComment(true);
        setIsCommentModeOpen(false);
    }

    function handleSaveArticle() {
        if (!article) return;
        setSavedArticles((currentArticles) => {
            const alreadySaved = currentArticles.some(
                (savedArticle) => savedArticle.id === article.id
            );
            return alreadySaved
                ? currentArticles.filter(
                    (savedArticle) => savedArticle.id !== article.id
                )
                : [...currentArticles, article];
        });
    }

    // Đang tải dữ liệu
    if (!article && loading) {
        return (
            <section className="container">
                <p>Đang tải thông tin bài viết...</p>
            </section>
        );
    }

    // Có lỗi khi tải RSS
    if (!article && error) {
        return (
            <section className="container">
                <h1>Không thể tải bài viết</h1>
                <p>{error.message}</p>
                <Link to="/">Quay lại trang chủ</Link>
            </section>
        );
    }

    // Không tìm thấy bài viết
    if (!article) {
        return (
            <section className="container">
                <h1>Không tìm thấy bài viết</h1>
                <p>Bài viết không tồn tại</p>
                <Link to="/">Quay lại trang chủ</Link>
            </section>
        );
    }

    const categoryArticles = articles.filter((item) =>
            item.feedCategory === article.feedCategory &&
            item.id !== article.id &&
            item.sourceUrl !== article.sourceUrl
    );
    const latestArticles = [...categoryArticles]
        .sort(
            (first, second) =>
                (Number(second.publishedAt) || 0) -
                (Number(first.publishedAt) || 0)
        )
        .slice(0, 5);
    const latestArticleKeys = new Set(
        latestArticles.map((item) => item.id || item.sourceUrl)
    );
    const relatedArticles = categoryArticles
        .filter(
            (item) =>
                !latestArticleKeys.has(item.id || item.sourceUrl)
        )
        .sort(
            (first, second) =>
                (Number(second.publishedAt) || 0) -
                (Number(first.publishedAt) || 0)
        )
        .slice(0, 4);

    // Tìm chuyên mục tương ứng
    const category = CATEGORIES.find(
        (item) => item.name === article.feedCategory
    );
    const articleKey = article.id || article.sourceUrl;
    const storedComments = Array.isArray(comments) ? comments : [];
    const articleComments = storedComments.filter(
        (comment) => comment.articleKey === articleKey
    );

    async function handleSummaryRequest() {
    if (!articleContent || contentLoading || summaryRequestKey.current === articleKey) {
        return;
    }
    if (summaryArticleKey === articleKey && summary) {
        return;
    }

    const cachedSummary = getCachedSummary(articleKey, articleContent);

    if (cachedSummary) {
        setSummaryArticleKey(articleKey);
        setSummary(cachedSummary);
        setSummaryError(null);
        setSummaryLoading(false);
        console.log("[AI Summary] Sử dụng kết quả từ LocalStorage Cache.");
        return;
    }

    const requestId = ++summaryRequestId.current;

    summaryRequestKey.current = articleKey;
    setSummaryArticleKey(articleKey);
    setSummary("");
    setSummaryError(null);
    setSummaryLoading(true);

    try {
        const result = await summarizeArticle(articleContent);

        if (requestId === summaryRequestId.current) {
            setSummary(result);
            //Lưu kqua khi AI trả về thành công
            saveCachedSummary(articleKey, articleContent, result);
        }
    } catch (error) {
        if (requestId === summaryRequestId.current) {
            setSummaryError(
                error instanceof Error
                    ? error.message
                    : "Không thể tóm tắt bài báo."
            );
        }
    } finally {
        if (requestId === summaryRequestId.current) {
            setSummaryLoading(false);
            summaryRequestKey.current = null;
        }
    }
    }

    function handleSummaryToggle() {
        if (isSummaryOpen) {
            setIsSummaryOpen(false);
            return;
        }
        setIsSummaryOpen(true);
        if (
            summaryArticleKey !== articleKey ||
            (!summary && !summaryLoading)
        ) {
            handleSummaryRequest();
        }
    }

    const speechText = buildArticleSpeechText(article, articleContent);
    const categoryPath = category?.slug === "trang-chu"
        ? "/"
        : category?.slug === "tin-moi-nhat"
            ? "/tin-moi-nhat.htm"
            : category
                ? `/category/${category.slug}`
                : null;

    const extractedAuthors = articleContent?.authors ?? [];
    const fallbackAuthors = article.authors ?? [];

    function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const content = commentText.trim();
        if (!user || !content) return;
        const anonymousNumber = isAnonymousComment
            ? getOrCreateAnonymousNumber()
            : undefined;
        if (isAnonymousComment && anonymousNumber === undefined) {
            setCommentIdentityError(
                "Đã hết số ẩn danh khả dụng từ 1 đến 1000 trên thiết bị này."
            );
            return;
        }

        const newComment: ArticleComment = {
            id: crypto.randomUUID(),
            articleKey,
            authorName: isAnonymousComment
                ? `${ANONYMOUS_COMMENT_NAME} ${anonymousNumber}`
                : user.name,
            authorEmail: user.email,
            isAnonymous: isAnonymousComment,
            content,
            createdAt: new Date().toISOString(),
        };
        setComments((currentComments) => [
            newComment,
            ...(Array.isArray(currentComments) ? currentComments : []),
        ]);
        setCommentText("");
        setCommentIdentityError("");
    }

    function canManageComment(comment: ArticleComment): boolean {
        return Boolean(
            user &&
            (comment.authorEmail
                ? comment.authorEmail.toLowerCase() === user.email.toLowerCase()
                : !comment.isAnonymous && comment.authorName === user.name)
        );
    }

    function handleCommentUpdate(
        event: FormEvent<HTMLFormElement>,
        commentId: string
    ) {
        event.preventDefault();
        const content = editingCommentText.trim();
        const comment = articleComments.find((item) => item.id === commentId);
        if (!user || !content || !comment || !canManageComment(comment)) return;

        setComments((currentComments) =>
            Array.isArray(currentComments)
                ? currentComments.map((item) =>
                    item.id === commentId && item.articleKey === articleKey
                        ? { ...item, content }
                        : item
                )
                : []
        );
        setEditingCommentId(null);
        setEditingCommentText("");
    }

    function handleCommentDelete(comment: ArticleComment) {
        if (!canManageComment(comment)) return;
        if (!window.confirm("Bạn có chắc muốn xóa bình luận này?")) return;

        setComments((currentComments) =>
            Array.isArray(currentComments)
                ? currentComments.filter(
                    (item) =>
                        item.id !== comment.id || item.articleKey !== articleKey
                )
                : []
        );
        if (editingCommentId === comment.id) {
            setEditingCommentId(null);
            setEditingCommentText("");
        }
    }

    return (
        <div className={styles.page}>
            <div className={`${styles.layout} ${isBilingual ? styles.layoutWide : ""}`}>
                {/* Nội dung bài viết */}
                <article className={styles.article}>
                    <div className={styles.topBar}>
                        {/* Breadcrumb */}
                        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                            <Link to="/">Trang chủ</Link>
                            <span>/</span>
                            {categoryPath ? (
                                <Link to={categoryPath}>
                                    {article.feedCategory}
                                </Link>
                            ) : (
                                <span>{article.feedCategory || "Tin tức"}</span>
                            )}
                        </nav>
                        {article.publishedAt && (
                            <time className={styles.publishTime}>
                                {formatDateTime(article.publishedAt)}
                            </time>
                        )}
                    </div>
                    <div className={styles.articleToolbar} role="toolbar" aria-label="Thao tác bài viết">
                        <button
                            type="button"
                            className={`${styles.toolbarButton} ${isSummaryOpen ? styles.toolbarButtonActive : ""}`}
                            onClick={handleSummaryToggle}
                            disabled={contentLoading || !articleContent}
                            aria-label="Tóm tắt nội dung bằng AI"
                            aria-expanded={isSummaryOpen}
                            title="Tóm tắt bằng AI"
                        >
                            <FiZap aria-hidden="true" />
                        </button>
                        <span className={styles.toolbarDivider}></span>
                        <button
                            type="button"
                            className={`${styles.toolbarButton} ${isSaved ? styles.toolbarButtonSaved : ""}`}
                            onClick={handleSaveArticle}
                            aria-label={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
                            aria-pressed={isSaved}
                            title={isSaved ? "Bỏ lưu bài viết" : "Lưu bài viết"}
                        >
                            <FiBookmark aria-hidden="true" />
                        </button>
                        {isSummaryOpen && (
                            <AISummaryPopover
                                title={article.title}
                                summary={summaryArticleKey === articleKey ? summary : ""}
                                loading={summaryArticleKey === articleKey && summaryLoading}
                                error={summaryArticleKey === articleKey ? summaryError : null}
                                onClose={() => setIsSummaryOpen(false)}
                                onRetry={handleSummaryRequest}
                            />
                        )}
                        <button
                            type="button"
                            className={`${styles.toolbarButton} ${isBilingual ? styles.toolbarButtonSaved : ""}`}
                            onClick={() => setIsBilingual((on) => !on)}
                            aria-pressed={isBilingual}
                            title="Chế độ song ngữ"
                        >
                            <FiColumns aria-hidden="true" />
                        </button>
                    </div>

                    {/* Tiêu đề */}
                    <h1 className={styles.title}>
                        {article.title}
                    </h1>

                    {/* Tác giả và thanh đọc báo */}
                    <div className={styles.authorAudioRow}>
                        <div className={styles.meta}>
                            {extractedAuthors.length > 0 ? (
                                <div className={styles.authorGroup}>
                                    <div className={styles.authorAvatars}>
                                        {extractedAuthors.map((author) => (
                                            <Link
                                                key={author.slug}
                                                to={`/tac-gia/${author.slug}`}
                                                state={{ author }}
                                                className={styles.authorAvatarLink}
                                                title={`Xem bài viết của ${author.name}`}
                                                aria-label={`Trang tác giả ${author.name}`}
                                            >
                                                {author.avatarUrl ? (
                                                    <img
                                                        src={author.avatarUrl}
                                                        alt={author.name}
                                                        className={styles.authorAvatarImg}
                                                    />
                                                ) : (
                                                    <span className={styles.authorAvatarFallback} aria-hidden="true">
                                                        {author.name.charAt(0).toUpperCase()}
                                                    </span>
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                    <div className={styles.authorNames}>
                                        {extractedAuthors.map((author, index) => (
                                            <span key={author.slug}>
                                                {index > 0 && ", "}
                                                <Link
                                                    to={`/tac-gia/${author.slug}`}
                                                    state={{ author }}
                                                    className={styles.authorNameLink}
                                                >
                                                    {author.name}
                                                </Link>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ) : fallbackAuthors.length > 0 ? (
                                <span>
                                    Tác giả:{" "}
                                    <strong>{fallbackAuthors.join(", ")}</strong>
                                </span>
                            ) : null}
                        </div>
                        <ArticleAudioPlayer
                            articleKey={articleKey}
                            text={speechText}
                            disabled={contentLoading}
                        />
                    </div>

                    {/* Mô tả ngắn */}
                    {article.description && (
                        <p className={styles.lead}>
                            {article.description}
                        </p>
                    )}

                    {/* Ảnh bài viết */}
                    {showHeroImage && article.imageUrl && (
                        <figure className={styles.hero}>
                            <img src={article.imageUrl} alt={article.title} loading="lazy" />
                        </figure>
                    )}

                    {/* Nội dung chi tiết */}
                    <div className={styles.content}>
                        {/* loading */}
                        {contentLoading && (
                            <p>Đang tải nội dung bài báo...</p>
                        )}

                        {/* error */}
                        {contentError && (
                            <p role="alert">
                                Không thể tải nội dung bài báo:
                                {" "}{contentError.message}
                            </p>
                        )}

                        {/* content */}
                        {articleContent && (
                            isBilingual ? (
                                <BilingualView
                                    key={articleKey}
                                    blocks={articleContent.content}
                                    articleKey={articleKey}
                                    articleTitle={article.title}
                                />
                            ) :
                                (
                                    <>
                                {articleContent.content.map((block, index) => {
                                    switch (block.type) {
                                        // Đoạn văn
                                        case "paragraph":
                                            return (
                                                <p key={index}>
                                                    {block.text}
                                                </p>
                                            );

                                        // Tiêu đề phụ
                                        case "heading": {
                                            const HeadingTag =
                                                block.level === 3 ? "h3" : "h2";
                                            return (
                                                <HeadingTag key={index}>
                                                    {block.text}
                                                </HeadingTag>
                                            );
                                        }

                                        // Hình ảnh và chú thích
                                        case "image":
                                            return (
                                                <figure
                                                    key={index}
                                                    className={styles.contentFigure}
                                                >
                                                    {block.imageUrl && (
                                                        <img
                                                            src={block.imageUrl}
                                                            alt={block.alt}
                                                            loading="lazy"
                                                        />
                                                    )}
                                                    {block.caption && (
                                                        <figcaption>
                                                            {block.caption}
                                                        </figcaption>
                                                    )}
                                                </figure>
                                            );

                                        // Trích dẫn
                                        case "quote":
                                            return (
                                                <blockquote key={index}>
                                                    {block.text}
                                                </blockquote>
                                            );

                                        // Danh sách
                                        case "list": {
                                            const ListTag =
                                                block.ordered ? "ol" : "ul";
                                            return (
                                                <ListTag key={index}>
                                                    {block.items.map((item, i) => (
                                                        <li key={i}>{item}</li>
                                                    ))}
                                                </ListTag>
                                            );
                                        }

                                        default:
                                            return null;
                                    }
                                })}
                            </>
                                )
                        )}

                        {/* Không có dữ liệu */}
                        {!contentLoading && !contentError && !articleContent && (
                            <p>Chưa có nội dung bài báo.</p>
                        )}
                    </div>           

                    <section className={styles.relatedSection} aria-label="Bài viết liên quan">
                        {relatedArticles.length > 0 ? (
                            <div className={styles.relatedGrid}>
                                {relatedArticles.map((relatedArticle) => (
                                    <Link
                                        key={relatedArticle.id || relatedArticle.sourceUrl}
                                        to={`/article/${encodeURIComponent(relatedArticle.id || relatedArticle.sourceUrl)}`}
                                        state={{ article: relatedArticle }}
                                        className={styles.relatedCard}
                                    >
                                        {relatedArticle.imageUrl && (
                                            <img
                                                src={relatedArticle.imageUrl}
                                                alt=""
                                                loading="lazy"
                                                className={styles.relatedImage}
                                            />
                                        )}
                                        <div className={styles.relatedBody}>
                                            <span className={styles.relatedTitle}>
                                                {relatedArticle.title}
                                            </span>
                                            {relatedArticle.description && (
                                                <p className={styles.relatedDescription}>
                                                    {relatedArticle.description}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : null}
                    </section>

                    <section className={styles.commentsSection} aria-labelledby="comments-title">
                        <h2 id="comments-title" className={styles.sectionTitle}>
                            Bình luận ({articleComments.length})
                        </h2>
                        {user ? (
                            <form className={styles.commentForm} onSubmit={handleCommentSubmit}>
                                <div className={styles.commentMode} ref={commentModeRef}>
                                    <button
                                        type="button"
                                        className={styles.commentModeButton}
                                        onClick={() => setIsCommentModeOpen((open) => !open)}
                                        aria-label={`Danh tính bình luận: ${isAnonymousComment ? `${ANONYMOUS_COMMENT_NAME} ${anonymousNumber}` : user.name}`}
                                        aria-expanded={isCommentModeOpen}
                                        aria-haspopup="menu"
                                        title="Chọn danh tính bình luận"
                                    >
                                        {isAnonymousComment ? (
                                            <span className={`${styles.commentAvatar} ${styles.commentAvatarAnonymous}`}>
                                                <FaUserSecret aria-hidden="true" />
                                            </span>
                                        ) : (
                                            <span className={styles.commentAvatar}>
                                                {getCommentAvatarInitial(user.name)}
                                            </span>
                                        )}
                                        <FiChevronDown className={styles.commentModeChevron} aria-hidden="true" />
                                    </button>
                                    {isCommentModeOpen && (
                                        <div className={styles.commentModeMenu} role="menu">
                                            <button
                                                type="button"
                                                className={styles.commentModeOption}
                                                role="menuitem"
                                                onClick={() => {
                                                    setIsAnonymousComment(false);
                                                    setIsCommentModeOpen(false);
                                                    setCommentIdentityError("");
                                                }}
                                            >
                                                <span className={styles.commentAvatar}>
                                                    {getCommentAvatarInitial(user.name)}
                                                </span>
                                                <span>{user.name}</span>
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.commentModeOption}
                                                role="menuitem"
                                                onClick={handleAnonymousModeSelect}
                                            >
                                                <span className={`${styles.commentAvatar} ${styles.commentAvatarAnonymous}`}>
                                                    <FaUserSecret aria-hidden="true" />
                                                </span>
                                                <span>
                                                    {ANONYMOUS_COMMENT_NAME}
                                                    {anonymousNumber !== undefined && ` ${anonymousNumber}`}
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <label className={styles.visuallyHidden} htmlFor="article-comment">
                                    Viết bình luận
                                </label>
                                <textarea
                                    id="article-comment"
                                    placeholder="Chia sẻ ý kiến của bạn..."
                                    rows={1}
                                    value={commentText}
                                    onChange={(event) => setCommentText(event.target.value)}
                                    maxLength={1000}
                                    required
                                />
                                <button type="submit" disabled={!commentText.trim()}>
                                    Gửi
                                </button>
                            </form>
                        ) : (
                            <p className={styles.loginPrompt}>
                                Vui lòng{" "}
                                <button type="button" onClick={openAuthModal}>
                                    đăng nhập
                                </button>{" "}
                                để bình luận.
                            </p>
                        )}
                        {commentIdentityError && (
                            <p className={styles.commentIdentityError} role="alert">
                                {commentIdentityError}
                            </p>
                        )}
                        {articleComments.length > 0 && (
                            <ol className={styles.commentList}>
                                {articleComments.map((comment) => (
                                    <li key={comment.id} className={styles.commentItem}>
                                        <div className={styles.commentItemHeader}>
                                            {comment.isAnonymous ? (
                                                <span className={`${styles.commentAvatar} ${styles.commentAvatarAnonymous}`}>
                                                    <FaUserSecret aria-hidden="true" />
                                                </span>
                                            ) : (
                                                <span className={styles.commentAvatar}>
                                                    {getCommentAvatarInitial(comment.authorName)}
                                                </span>
                                            )}
                                            <div className={styles.commentMeta}>
                                                <div className={styles.commentMetaDetails}>
                                                    <strong>{comment.authorName}</strong>
                                                    <time dateTime={comment.createdAt}>
                                                        {formatDateTime(comment.createdAt)}
                                                    </time>
                                                </div>
                                                {canManageComment(comment) && (
                                                    <div className={styles.commentActions}>
                                                        <button
                                                            type="button"
                                                            className={styles.commentActionButton}
                                                            onClick={() => {
                                                                setEditingCommentId(comment.id);
                                                                setEditingCommentText(comment.content);
                                                            }}
                                                            aria-label="Sửa bình luận"
                                                            title="Sửa bình luận"
                                                        >
                                                            <FiEdit2 aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`${styles.commentActionButton} ${styles.commentDeleteButton}`}
                                                            onClick={() => handleCommentDelete(comment)}
                                                            aria-label="Xóa bình luận"
                                                            title="Xóa bình luận"
                                                        >
                                                            <FiTrash2 aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {editingCommentId === comment.id &&
                                        canManageComment(comment) ? (
                                            <form
                                                className={styles.commentEditForm}
                                                onSubmit={(event) =>
                                                    handleCommentUpdate(event, comment.id)
                                                }
                                            >
                                                <label
                                                    className={styles.visuallyHidden}
                                                    htmlFor={`edit-comment-${comment.id}`}
                                                >
                                                    Sửa nội dung bình luận
                                                </label>
                                                <textarea
                                                    id={`edit-comment-${comment.id}`}
                                                    value={editingCommentText}
                                                    onChange={(event) =>
                                                        setEditingCommentText(event.target.value)
                                                    }
                                                    maxLength={1000}
                                                    required
                                                />
                                                <div className={styles.commentEditActions}>
                                                    <button
                                                        type="button"
                                                        className={styles.commentCancelButton}
                                                        onClick={() => {
                                                            setEditingCommentId(null);
                                                            setEditingCommentText("");
                                                        }}
                                                    >
                                                        Hủy
                                                    </button>
                                                    <button
                                                        type="submit"
                                                        className={styles.commentSaveButton}
                                                        disabled={!editingCommentText.trim()}
                                                    >
                                                        Lưu
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <p className={styles.commentText}>
                                                {comment.content}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </article>

                {/* Sidebar */}
                <aside className={styles.sidebar}>
                    <section className={styles.latestNews} aria-labelledby="latest-news-title">
                        <h2 id="latest-news-title" className={styles.latestNewsTitle}>
                            Đọc nhiều trong {article.feedCategory || "chuyên mục"}
                        </h2>
                        {latestArticles.length > 0 ? (
                            <ol className={styles.latestNewsList}>
                                {latestArticles.map((latestArticle, index) => (
                                    <li
                                        key={latestArticle.id || latestArticle.sourceUrl}
                                        className={styles.latestNewsItem}
                                    >
                                        <span className={styles.latestNewsNumber}>
                                            {index + 1}.
                                        </span>
                                        <Link
                                            to={`/article/${encodeURIComponent(latestArticle.id || latestArticle.sourceUrl)}`}
                                            state={{ article: latestArticle }}
                                            className={styles.latestArticleLink}
                                        >
                                            <span className={styles.latestArticleTitle}>
                                                {latestArticle.title}
                                            </span>
                                            {latestArticle.imageUrl && (
                                                <img
                                                    src={latestArticle.imageUrl}
                                                    alt=""
                                                    loading="lazy"
                                                    className={styles.latestArticleImage}
                                                />
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <p className={styles.emptyLatestNews}>
                                Chưa có tin mới trong chuyên mục này.
                            </p>
                        )}
                    </section>
                    <RecommendedArticles currentArticle={article} articles={articles} />
                </aside>
            </div>
         </div>
    );
}

export default ArticleDetail;

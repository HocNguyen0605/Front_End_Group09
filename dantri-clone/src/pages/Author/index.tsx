import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import ArticleCard from "../../components/article/ArticleCard";
import ErrorMessage from "../../components/ui/ErrorMessage";
import Loading from "../../components/ui/Loading";
import { useFetchAllArticles } from "../../hooks/useFetchAllArticles";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { fetchAuthorProfile } from "../../services/articleService";
import type { Article, ArticleAuthor, AuthorProfile } from "../../types/article";
import styles from "./Author.module.css";

interface AuthorLocationState {
    author?: ArticleAuthor;
}

function normalizeArticleUrl(url: string): string {
    try {
        const parsed = new URL(url, "https://dantri.com.vn");
        return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "");
    } catch {
        return url.trim();
    }
}

function AuthorPage() {
    const { slug } = useParams();
    const location = useLocation();
    const passedAuthor = (location.state as AuthorLocationState | null)?.author;

    const [state, setState] = useState<{
        profile: AuthorProfile | null;
        loading: boolean;
        error: Error | null;
    }>({
        profile: null,
        loading: Boolean(slug),
        error: null,
    });

    const { articles: rssArticles } = useFetchAllArticles();
    const [followedAuthors, setFollowedAuthors] = useLocalStorage<string[]>(
        "followedAuthors",
        []
    );

    useEffect(() => {
        if (!slug) return;
        let ignore = false;
        const authorSlug = slug;

        async function loadAuthorProfile() {
            try {
                const data = await fetchAuthorProfile(authorSlug);
                if (!ignore) {
                    setState({ profile: data, loading: false, error: null });
                }
            } catch (err) {
                if (!ignore) {
                    setState({
                        profile: null,
                        loading: false,
                        error: err instanceof Error ? err : new Error(String(err)),
                    });
                }
            }
        }

        loadAuthorProfile();

        return () => {
            ignore = true;
        };
    }, [slug]);

    const { profile, loading } = state;
    const error = !slug ? new Error("Không tìm thấy đường dẫn tác giả.") : state.error;

    // check các bài viết RSS hiện tại khớp list bài viết của tác giả
    const authorArticles = useMemo<Article[]>(() => {
        if (!profile) return [];
        const rssByUrl = new Map<string, Article>();
        rssArticles.forEach((article) => {
            if (article.sourceUrl) {
                rssByUrl.set(normalizeArticleUrl(article.sourceUrl), article);
            }
        });
        return profile.articles.map((authorArticle) => {
            const matchedRss = rssByUrl.get(normalizeArticleUrl(authorArticle.sourceUrl));
            if (matchedRss) {
                return {
                    ...matchedRss,
                    authors: matchedRss.authors.length > 0 ? matchedRss.authors : [profile.name],
                };
            }
            return authorArticle;
        });
    }, [profile, rssArticles]);

    const currentSlug = profile?.slug || slug || "";
    const isFollowed = currentSlug ? followedAuthors.includes(currentSlug) : false;
// xu ly follow 
    function handleToggleFollow() {
        if (!currentSlug) return;
        setFollowedAuthors((current) =>
            current.includes(currentSlug)
                ? current.filter((item) => item !== currentSlug)
                : [...current, currentSlug]
        );
    }

    const displayName = profile?.name || passedAuthor?.name || "";
    const displayAvatar = profile?.avatarUrl || passedAuthor?.avatarUrl || null;

    if (loading && !displayName) {
        return (
            <main className={styles.page}>
                <Loading message="Đang tải thông tin tác giả..." />
            </main>
        );
    }
    if (error && !profile) {
        return (
            <main className={styles.page}>
                <div className={styles.contentWrap}>
                    <ErrorMessage message={`Không thể tải trang tác giả: ${error.message}`} />
                    <Link to="/" className={styles.backLink}>
                        Quay lại trang chủ
                    </Link>
                </div>
            </main>
        );
    }
    return (
        <main className={styles.page}>
            <div className={styles.contentWrap}>
                <h2 className={styles.sectionHeading}>Thông tin tác giả</h2>

                <header className={styles.authorHeader}>
                    <div className={styles.authorIdentity}>
                        <div className={styles.avatarWrap}>
                            {displayAvatar ? (
                                <img
                                    src={displayAvatar}
                                    alt={displayName}
                                    className={styles.avatarImg}
                                />
                            ) : (
                                <span className={styles.avatarFallback} aria-hidden="true">
                                    {displayName.charAt(0).toUpperCase()}
                                </span>
                            )}
                        </div>

                        <div className={styles.authorMeta}>
                            <h1 className={styles.authorName}>{displayName}</h1>
                            {profile?.description && (
                                <p className={styles.authorDescription}>{profile.description}</p>
                            )}
                        </div>
                    </div>

                    <div className={styles.followWrap}>
                        <button
                            type="button"
                            className={`${styles.followButton} ${isFollowed ? styles.followButtonActive : ""}`}
                            onClick={handleToggleFollow}
                            aria-pressed={isFollowed}
                        >
                            {isFollowed ? "✓ Đang theo dõi" : "+ Theo dõi"}
                        </button>
                    </div>
                </header>

                <section className={styles.articlesSection} aria-label="Bài viết của tác giả">
                    <h2 className={styles.articlesHeading}>
                        Bài viết mới nhất từ{" "}
                        <span className={styles.authorHighlight}>{displayName}</span>
                    </h2>

                    {loading ? (
                        <Loading message="Đang tải danh sách bài viết..." />
                    ) : authorArticles.length > 0 ? (
                        <div className={styles.articleList}>
                            {authorArticles.map((article) => (
                                <ArticleCard
                                    key={article.id || article.sourceUrl}
                                    article={article}
                                    variant="horizontal"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className={styles.emptyText}>
                            Chưa có bài viết nào từ tác giả này.
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}

export default AuthorPage;

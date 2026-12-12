import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loading from "../../../components/ui/Loading";
import { useLocalStorage } from "../../../hooks/useLocalStorage";
import { fetchAuthorProfile } from "../../../services/articleService";
import type { AuthorProfile } from "../../../types/article";
import styles from "../Account.module.css";

function formatSlugFallback(slug: string): string {
    return slug
        .split("-")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}
function FollowedAuthorsSection() {
    const [followedAuthors, setFollowedAuthors] = useLocalStorage<string[]>(
        "followedAuthors",
        []
    );
    const [profiles, setProfiles] = useState<Record<string, AuthorProfile | null>>({});
    const missingSlugs = followedAuthors.filter((slug) => !(slug in profiles));
    const loading = missingSlugs.length > 0 && Object.keys(profiles).length === 0;

    useEffect(() => {
        if (missingSlugs.length === 0) return;

        let ignore = false;

        Promise.all(
            missingSlugs.map(async (slug) => {
                try {
                    const data = await fetchAuthorProfile(slug);
                    return [slug, data] as const;
                } catch {
                    return [slug, null] as const;
                }
            })
        ).then((entries) => {
            if (ignore) return;
            setProfiles((prev) => {
                const next = { ...prev };
                entries.forEach(([slug, profile]) => {
                    next[slug] = profile;
                });
                return next;
            });
        });
        return () => {
            ignore = true;
        };
    }, [missingSlugs]);

    function handleUnfollow(slug: string) {
        setFollowedAuthors((current) => current.filter((item) => item !== slug));
    }
    return (
        <section aria-labelledby="followed-authors-heading">
            <h1 id="followed-authors-heading" className={styles.pageTitle}>
                Tác giả đang theo dõi
            </h1>

            {followedAuthors.length === 0 ? (
                <div className={styles.emptyState}>
                    <h2 className={styles.emptyTitle}>Bạn chưa theo dõi tác giả nào</h2>
                    <Link to="/" className={styles.primaryBtn}>
                        Về trang chủ
                    </Link>
                </div>
            ) : loading ? (
                <Loading message="Đang tải danh sách tác giả..." />
            ) : (
                <div className={styles.authorList}>
                    {followedAuthors.map((slug) => {
                        const profile = profiles[slug];
                        const displayName = profile?.name || formatSlugFallback(slug);

                        return (
                            <article key={slug} className={styles.authorCard}>
                                <Link
                                    to={`/tac-gia/${encodeURIComponent(slug)}`}
                                    className={styles.authorIdentity}
                                >
                                    <div className={styles.authorAvatarWrap}>
                                        {profile?.avatarUrl ? (
                                            <img
                                                src={profile.avatarUrl}
                                                alt={displayName}
                                                className={styles.authorAvatarImg}
                                            />
                                        ) : (
                                            <span className={styles.authorAvatarFallback} aria-hidden="true">
                                                {displayName.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>

                                    <div className={styles.authorMeta}>
                                        <h2 className={styles.authorName}>{displayName}</h2>
                                        {profile?.description && (
                                            <p className={styles.authorDesc}>{profile.description}</p>
                                        )}
                                    </div>
                                </Link>

                                <button
                                    type="button"
                                    className={styles.unfollowBtn}
                                    onClick={() => handleUnfollow(slug)}
                                    title="Bỏ theo dõi tác giả"
                                >
                                    ✓ Đang theo dõi
                                </button>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default FollowedAuthorsSection;

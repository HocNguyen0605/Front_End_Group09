import { CATEGORIES } from "../config/categories";
import type { Article, ArticleAuthor, ArticleContent, AuthorProfile, ContentBlock } from "../types/article";

const ARTICLE_PROXY_PREFIX = "/api/article-proxy";

const ALLOWED_HOSTS = [
    "dantri.com.vn",
    "www.dantri.com.vn",
];

// lấy html bài báo
export async function fetchArticleHtml(sourceUrl: string): Promise<string> {
    const articleUrl = new URL(sourceUrl);

    if (
        articleUrl.protocol !== "https:" ||
        !ALLOWED_HOSTS.includes(articleUrl.hostname)
    ) {
        throw new Error("URL bài báo không hợp lệ");
    }

    const requestPath =
        ARTICLE_PROXY_PREFIX +
        articleUrl.pathname +
        articleUrl.search;

    const response = await fetch(requestPath);

    if (!response.ok) {
        throw new Error(
            `Không thể lấy bài báo. HTTP ${response.status}`
        );
    }

    return await response.text();
}

// lấy văn bản

function getText(element: Element | null | undefined): string {
    return element?.textContent
        ?.replace(/\s+/g, " ")
        .trim() || "";
}

// lấy url hình ảnh 

function getImageUrl(img: Element, sourceUrl: string): string | null {
    const rawUrl =
        img.getAttribute("data-src") ||
        img.getAttribute("data-original") ||
        img.getAttribute("data-lazy-src") ||
        img.getAttribute("src");

    if (!rawUrl || rawUrl.startsWith("data:")) {
        return null;
    }

    try {
        const url = new URL(rawUrl, sourceUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
            return null;
        }

        return url.href;
    } catch {
        return null;
    }
}

// trích xuất slug tác giả từ URL
function extractAuthorSlug(href: string): string | null {
    try {
        const url = new URL(href, "https://dantri.com.vn");
        const match = url.pathname.match(/\/tac-gia\/([^/]+)\/?$/);
        return match?.[1] || null;
    } catch {
        return null;
    }
}

// trích xuất danh sách tác giả từ HTML bài báo
function extractAuthors(doc: Document, sourceUrl: string): ArticleAuthor[] {
    const authorLinks = doc.querySelectorAll('a[rel="author"]');
    const authorMap = new Map<string, ArticleAuthor>();

    authorLinks.forEach((link) => {
        const href = link.getAttribute("href");
        if (!href) return;

        const slug = extractAuthorSlug(href);
        if (!slug) return;

        let profileUrl: string;
        try {
            profileUrl = new URL(href, "https://dantri.com.vn").href;
        } catch {
            return;
        }
        const img = link.querySelector("img");
        const avatarUrl = img ? getImageUrl(img, sourceUrl) : null;
        const imgAlt = img?.getAttribute("alt")?.trim() || "";
        const textName = getText(link);
        
        const existing = authorMap.get(slug);
        if (existing) {
            if (textName) existing.name = textName;
            else if (!existing.name && imgAlt) existing.name = imgAlt;
            if (avatarUrl && !existing.avatarUrl) existing.avatarUrl = avatarUrl;
        } else {
            authorMap.set(slug, {
                name: textName || imgAlt,
                slug,
                profileUrl,
                avatarUrl,
            });
        }
    });

    return Array.from(authorMap.values()).filter((author) => author.name.length > 0);
}

// extract content bài báo

export function extractArticleContent(html: string, sourceUrl: string): ArticleContent {
    const doc = new DOMParser().parseFromString(
        html,
        "text/html"
    );

    // Tìm vùng chứa bài báo
    const articleRoot = doc.querySelector(
        "#articleContent, article.e-magazine"
    );
    const body = doc.querySelector(
        "#desktop-in-article, .e-magazine__body"
    );

    if (!body) {
        throw new Error(
            "Không tìm thấy cấu trúc nội dung bài báo"
        );
    }

    // Clone để loại bỏ quảng cáo
    const cleanBody = body.cloneNode(true) as Element;
    // Loại bỏ những useless element 
    cleanBody.querySelectorAll(`
        script,
        style,
        noscript,
        iframe,
        button,
        .dta-unit,
        [id^="dta-"],
        [id^="desktop-in-article-"]
    `).forEach((element) => element.remove());

    const content: ContentBlock[] = [];

    // Duyệt các thành phần theo đúng thứ tự xuất hiện
    const elements = cleanBody.querySelectorAll(
        "h2, h3, p, figure, blockquote, ul, ol"
    );

    elements.forEach((element) => {

        const tag = element.tagName;

        // Tránh lấy trùng nội dung bên trong figure
        if (
            tag !== "FIGURE" &&
            element.closest("figure")
        ) {
            return;
        }

        // Tránh lấy trùng nội dung blockquote
        if (
            tag !== "BLOCKQUOTE" &&
            element.closest("blockquote")
        ) {
            return;
        }

        // Không lấy paragraph bên trong danh sách
        if (
            ["P", "H2", "H3"].includes(tag) &&
            element.closest("ul, ol")
        ) {
            return;
        }

        // Đoạn văn
        if (tag === "P") {
            const text = getText(element);

            if (text) {
                content.push({
                    type: "paragraph",
                    text,
                });
            }

            return;
        }

        // Tiêu đề phụ
        if (tag === "H2" || tag === "H3") {
            const text = getText(element);

            if (text) {
                content.push({
                    type: "heading",
                    level: Number(tag[1]),
                    text,
                });
            }

            return;
        }

        // Hình ảnh và chú thích
        if (tag === "FIGURE") {
            const img = element.querySelector("img");

            const imageUrl = img
                ? getImageUrl(img, sourceUrl)
                : null;

            const caption = getText(
                element.querySelector("figcaption")
            );

            if (imageUrl || caption) {
                content.push({
                    type: "image",
                    imageUrl,
                    alt: img?.getAttribute("alt") || "",
                    caption,
                });
            }

            return;
        }

        // Trích xuất trích dẫn
        if (tag === "BLOCKQUOTE") {
            const text = getText(element);

            if (text) {
                content.push({
                    type: "quote",
                    text,
                });
            }

            return;
        }

        // Danh sách
        if (tag === "UL" || tag === "OL") {
            const items = [...element.children]
                .filter((item) => item.tagName === "LI")
                .map(getText)
                .filter(Boolean);

            if (items.length > 0) {
                content.push({
                    type: "list",
                    ordered: tag === "OL",
                    items,
                });
            }
        }
    });

    if (content.length === 0) {
        throw new Error("Không trích xuất được nội dung");
    }

    const authors = extractAuthors(doc, sourceUrl);

    return {
        title: getText(
            articleRoot?.querySelector("h1") ||
            doc.querySelector("h1")
        ),

        summary: getText(
            articleRoot?.querySelector("h2") ||
            doc.querySelector(".e-magazine__sapo")
        ),

        authors,

        content,

        stats: {
            paragraphCount: content.filter(
                (item) => item.type === "paragraph"
            ).length,

            imageCount: content.filter(
                (item) => item.type === "image"
            ).length,

            blockCount: content.length,
        },
    };
}
// hàm lấy html và extract nội dung bài báo

export async function fetchArticleContent(sourceUrl: string): Promise<ArticleContent>  {
    const html = await fetchArticleHtml(sourceUrl);

    return extractArticleContent(html, sourceUrl);
}

function getCategoryNameByUrl(articleUrl: string): string {
    try {
        const firstSegment = new URL(articleUrl, "https://dantri.com.vn")
            .pathname.split("/")
            .filter(Boolean)[0];
        const category = CATEGORIES.find((item) => item.slug === firstSegment);
        return category?.name || "Tin tức";
    } catch {
        return "Tin tức";
    }
}

// lấy thông tin và danh sách bài viết từ trang tác giả Dân Trí
export async function fetchAuthorProfile(slug: string): Promise<AuthorProfile> {
    const cleanSlug = slug.replace(/^\/+|\/+$/g, "");
    const normalizedSlug = cleanSlug.endsWith(".htm") ? cleanSlug : `${cleanSlug}.htm`;
    const profileUrl = `https://dantri.com.vn/tac-gia/${normalizedSlug}`;

    const html = await fetchArticleHtml(profileUrl);
    const doc = new DOMParser().parseFromString(html, "text/html");

    let jsonLdName = "";
    let jsonLdImage: string | null = null;
    const ldScripts = doc.querySelectorAll('script[type="application/ld+json"]');
    ldScripts.forEach((script) => {
        try {
            const parsed = JSON.parse(script.textContent || "");
            if (parsed?.["@type"] === "ProfilePage") {
                if (parsed.mainEntity?.name) {
                    jsonLdName = String(parsed.mainEntity.name).trim();
                }
                if (parsed.image && typeof parsed.image === "string") {
                    jsonLdImage = parsed.image;
                }
            }
        } catch {
            // bỏ qua JSON-LD không hợp lệ
        }
    });

    const name =
        getText(doc.querySelector("h1.author-name, .author-meta h1")) ||
        jsonLdName;

    const avatarImg = doc.querySelector(".author-avatar img");
    const avatarUrl =
        (avatarImg ? getImageUrl(avatarImg, profileUrl) : null) ||
        jsonLdImage;

    const description = getText(doc.querySelector(".author-description"));

    if (!name) {
        throw new Error("Không tìm thấy thông tin tác giả");
    }

    const articleElements = doc.querySelectorAll("article.article-item");
    const articles: Article[] = [];
    const seenUrls = new Set<string>();

    articleElements.forEach((item) => {
        const titleLink = item.querySelector(".article-title a");
        const thumbLink = item.querySelector(".article-thumb a");
        const rawHref =
            titleLink?.getAttribute("href") ||
            thumbLink?.getAttribute("href");

        if (!rawHref) return;

        let articleUrl: string;
        try {
            articleUrl = new URL(rawHref, "https://dantri.com.vn").href;
        } catch {
            return;
        }

        if (seenUrls.has(articleUrl)) return;
        seenUrls.add(articleUrl);

        const img = item.querySelector(".article-thumb img");
        const imageUrl = img ? getImageUrl(img, profileUrl) : null;
        const title = getText(titleLink) || img?.getAttribute("alt")?.trim() || "";
        if (!title) return;

        const descriptionText = getText(
            item.querySelector(".article-excerpt .description, .article-excerpt")
        );

        articles.push({
            id: articleUrl,
            title,
            description: descriptionText,
            imageUrl,
            sourceUrl: articleUrl,
            authors: [name],
            publishedAt: 0,
            feedCategory: getCategoryNameByUrl(articleUrl),
        });
    });

    return {
        name,
        slug: normalizedSlug,
        profileUrl,
        avatarUrl,
        description,
        articles,
    };
}
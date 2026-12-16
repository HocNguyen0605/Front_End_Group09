import { fetchArticleHtml } from "./articleService";

export interface CategoryEvent {
    title: string;
    url: string;
}

const DANTRI_ORIGIN = "https://dantri.com.vn";
const EVENT_URL_PATTERN = /^\/event\/[^/]+-\d+\.htm$/i;
const CACHE_DURATION = 5 * 60 * 1000;

interface CategoryEventRequest {
    promise: Promise<CategoryEvent[]>;
    expiresAt: number;
}

const categoryEventCache = new Map<string, CategoryEventRequest>();

function normalizeText(value: string | null): string {
    return (value || "")
        .replace(/\s+/g, " ")
        .replace(/[:：]\s*$/, "")
        .trim();
}

function extractEventUrl(
    anchor: HTMLAnchorElement,
    categoryUrl: string
): string | null {
    const href = anchor.getAttribute("href");

    if (!href) {
        return null;
    }

    try {
        const url = new URL(href, categoryUrl);

        if (
            url.protocol !== "https:" ||
            !["dantri.com.vn", "www.dantri.com.vn"].includes(url.hostname) ||
            !EVENT_URL_PATTERN.test(url.pathname)
        ) {
            return null;
        }
        return url.href;
    } catch {
        return null;
    }
}

export function extractCategoryEvents(
    html: string,
    categoryUrl: string
): CategoryEvent[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const eventLabel = Array.from(doc.querySelectorAll<HTMLAnchorElement>("a[href]")).find(
        (anchor) => normalizeText(anchor.textContent) === "Dòng sự kiện"
    );
    if (!eventLabel) {
        return [];
    }

    let scope = eventLabel.parentElement;

    for (let depth = 0; scope && depth < 5; depth += 1) {
        const anchors = Array.from(
            scope.querySelectorAll<HTMLAnchorElement>("a[href]")
        );

        const events: CategoryEvent[] = [];
        const seenUrls = new Set<string>();

        for (const anchor of anchors) {
            const title = normalizeText(anchor.textContent);
            const url = extractEventUrl(anchor, categoryUrl);

            if (!title || !url || seenUrls.has(url)) {
                continue;
            }
            seenUrls.add(url);
            events.push({ title, url });
        }

        if (events.length > 0) {
            return events;
        }
        scope = scope.parentElement;
    }
    return [];
}

export async function fetchCategoryEvents(
    categorySlug: string
): Promise<CategoryEvent[]> {
    const cleanSlug = categorySlug.replace(/^\/+|\/+$/g, "");

    if (!/^[a-z0-9-]+$/i.test(cleanSlug)) {
        throw new Error("Slug chuyên mục không hợp lệ.");
    }

    const categoryUrl = `${DANTRI_ORIGIN}/${cleanSlug}.htm`;
    const cachedRequest = categoryEventCache.get(cleanSlug);
    const request = fetchArticleHtml(categoryUrl).then((html) => extractCategoryEvents(html, categoryUrl));

    if (cachedRequest && cachedRequest.expiresAt > Date.now()) {
        return cachedRequest.promise;
    }

    

    categoryEventCache.set(cleanSlug, {
        promise: request,
        expiresAt: Date.now() + CACHE_DURATION,
    });
    try {
        return await request;
    } catch (error) {
        categoryEventCache.delete(cleanSlug);
        throw error;
    }
}

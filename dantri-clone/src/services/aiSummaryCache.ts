
import type { ArticleContent } from "../types/article";
import { AI_SUMMARY_MODEL, AI_SUMMARY_PROMPT_VERSION } from "./aiSummaryService";

const CACHE_PREFIX = "dantri:ai-summary:v1:";
const CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

interface CachedSummary {
    version: number;
    model: string;
    promptVersion: string;
    summary: string;
    cachedAt: number;
}

// Tạo mã nhận diện nội dung bài báo để tránh dùng cache cũ
function createContentHash(content: string): string {
    let hashOne = 2166136261;
    let hashTwo = 0x9e3779b9;

    for (let index = 0; index < content.length; index += 1) {
        const charCode = content.charCodeAt(index);

        hashOne = Math.imul(hashOne ^ charCode, 16777619);
        hashTwo = Math.imul(hashTwo ^ charCode, 2246822519);
    }
    return `${(hashOne >>> 0).toString(36)}-${(hashTwo >>> 0).toString(36)}`;
}

function getStorageKey(
    articleKey: string,
    article: ArticleContent
): string {
    const contentSignature = JSON.stringify({
        title: article.title,
        summary: article.summary,
        content: article.content,
    });
    return (`${CACHE_PREFIX}${encodeURIComponent(articleKey)}:` + `${AI_SUMMARY_MODEL}:${AI_SUMMARY_PROMPT_VERSION}:` + createContentHash(contentSignature));
}

export function getCachedSummary(
    articleKey: string,
    article: ArticleContent
): string | null {
    const storageKey = getStorageKey(articleKey, article);

    try {
        const cachedData = localStorage.getItem(storageKey);

        if (!cachedData) {
            return null;
        }

        const cached = JSON.parse(cachedData) as CachedSummary;
        const isValid =
            cached.version === 1 &&
            cached.model === AI_SUMMARY_MODEL &&
            cached.promptVersion === AI_SUMMARY_PROMPT_VERSION &&
            typeof cached.summary === "string" &&
            cached.summary.trim().length > 0 &&
            Number.isFinite(cached.cachedAt);
        if (!isValid) {
            localStorage.removeItem(storageKey);
            return null;
        }

        const isExpired = Date.now() - cached.cachedAt > CACHE_TTL;

        if (isExpired || cached.cachedAt > Date.now() + 60000) {
            localStorage.removeItem(storageKey);
            return null;
        }
        return cached.summary;
    } catch (error) {
        console.warn("[AI Summary Cache] Không thể đọc cache:", error);
        return null;
    }
}

export function saveCachedSummary(
    articleKey: string,
    article: ArticleContent,
    summary: string
): void {
    if (!summary.trim()) {
        return;
    }

    const storageKey = getStorageKey(articleKey, article);
    const cacheData: CachedSummary = {
        version: 1,
        model: AI_SUMMARY_MODEL,
        promptVersion: AI_SUMMARY_PROMPT_VERSION,
        summary,
        cachedAt: Date.now(),
    };

    try {0
        localStorage.setItem(storageKey, JSON.stringify(cacheData));
    } catch (error) {
        // Cache thất bại không được làm hỏng kết quả AI vừa tạo
        console.warn("[AI Summary Cache] Không thể lưu cache:", error);
    }
}

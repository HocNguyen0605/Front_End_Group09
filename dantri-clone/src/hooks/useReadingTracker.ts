import { useEffect } from "react";
import { logReading } from "../services/readingLogService";
import type { Article } from "../types/article";

const MIN_READ_MS = 3000;

export function useReadingTracker(article: Article | undefined) {
    const articleId = article ? article.id || article.sourceUrl : null;
    const category = article?.feedCategory ?? null;

    useEffect(() => {
        if (!articleId || !category) return;

        const timer = setTimeout(() => logReading(articleId, category), MIN_READ_MS);
        return () => clearTimeout(timer);
    }, [articleId, category]);
}
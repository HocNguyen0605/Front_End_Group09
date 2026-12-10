import { useEffect, useState } from "react";
import { fetchArticles } from "../services/rssService";
import type {Article  } from "../types/article";

interface RssResult {
    url: string | null;
    articles: Article[];
    error: Error | null;
}
export function useFetchRss(rssUrl: string | undefined) {
    // Ghi kết quả kèm url
    const [result, setResult] = useState<RssResult>({ url: null, articles: [], error: null });

    useEffect(() => {
        if (!rssUrl) return;
        let ignore = false;

        fetchArticles(rssUrl)
            .then((articles) => {
                if (!ignore) setResult({ url: rssUrl, articles, error: null });
            })
            .catch((error) => {
                if (!ignore) setResult({ url: rssUrl, articles: [], error });
            });

        return () => {
            ignore = true;
        };
    }, [rssUrl]);

    const isCurrent = result.url === rssUrl;
    return {
        articles: isCurrent ? result.articles : [],
        loading: Boolean(rssUrl) && !isCurrent,
        error: isCurrent ? result.error : null,
    };
}
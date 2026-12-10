import { useEffect, useState } from "react";
import { fetchArticleContent } from "../services/articleService";
import type {ArticleContent  } from "../types/article";

interface ArticleContentState {
    data: ArticleContent | null;
    loading: boolean;
    error: Error | null;
}
 // gọi react để quản lý trạng thái dữ liệu 
export function useFetchArticleContent(sourceUrl: string | undefined) {
    const [state, setState] = useState<ArticleContentState>({
        data: null,
        loading: Boolean(sourceUrl),
        error: null,
    });

    useEffect(() => {
        let ignore = false;
        // Nếu chưa  có URL bài báo
        if (!sourceUrl) {
            setState({
                data: null,
                loading: false,
                error: null,
            });
            return;
        }
        // có rồi , thì load bài báo
        async function loadArticle(url: string) {
            setState({
                data: null,
                loading: true,
                error: null,
            });
            try {
                const data = await fetchArticleContent(url);
                if (!ignore) {
                    setState({
                        data,
                        loading: false,
                        error: null,
                    });
                }
            } catch (error) {
                if (!ignore) {
                    setState({
                        data: null,
                        loading: false,
                        error:
                            error instanceof Error
                            ? error
                            : new Error(String(error)),
                    });
                }
            }
        }
        loadArticle(sourceUrl);
        return () => {
            ignore = true;
        };
    }, [sourceUrl]);

    return state;
}
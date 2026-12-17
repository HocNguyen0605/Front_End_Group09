import type { ArticleContent, ContentBlock } from "../types/article";

export const AI_SUMMARY_MODEL = "gemini-3.5-flash-lite";
export const AI_SUMMARY_PROMPT_VERSION = "v2";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${AI_SUMMARY_MODEL}:generateContent`;
const MAX_RETRIES = 2;

interface GeminiErrorResponse {
    error?: {
        message?: string;
        details?: Array<{retryDelay?: string;}>;
    };
}

interface GeminiResponse {
    candidates?: Array<{
        content?: {
            parts?: Array<{text?: string; thought?: boolean;}>;
        };
    }>;
    promptFeedback?: {
        blockReason?: string;
    };
}

function getArticleText(content: ContentBlock[]): string {
    return content.map((block) => {
        switch (block.type) {
            case "paragraph":
            case "heading":
            case "quote":
                return block.text.trim();

            case "list":
                return block.items.join("\n").trim();

            case "image":
                return block.caption.trim();

            default:
                return "";
        }
    }).filter(Boolean).join("\n\n");
}

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRetryDelay(
    response: Response,
    errorData: GeminiErrorResponse | null,
    attempt: number
): number | null {
    const retryAfter = response.headers.get("Retry-After");

    if (retryAfter) {
        const seconds = Number(retryAfter);

        if (Number.isFinite(seconds)) {
            return Math.max(0, seconds * 1000);
        }

        const retryDate = Date.parse(retryAfter);

        if (Number.isFinite(retryDate)) {
            return Math.max(0, retryDate - Date.now());
        }
    }

    const retryInfo = errorData?.error?.details?.find(
        (detail) => detail.retryDelay
    )?.retryDelay;
    const retryMatch = errorData?.error?.message?.match(/retry in\s+([\d.]+)\s*s/i);
    const retryValue = retryInfo || (retryMatch ? `${retryMatch[1]}s` : null);

    if (retryValue) {
        const seconds = Number(retryValue.replace(/s$/i, ""));

        if (Number.isFinite(seconds)) {
            return Math.max(0, seconds * 1000);
        }
    }
    if ([408, 500, 502, 503, 504].includes(response.status)) {
        return 1000 * 2 ** attempt;
    }
    return null;
}

export async function summarizeArticle(article: ArticleContent): Promise<string> {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error("Chưa cấu hình Gemini API Key trong file .env.local");
    }

    const articleText = getArticleText(article.content);

    if (!articleText.trim()) {
        throw new Error("Không có nội dung văn bản để tóm tắt.");
    }

    const prompt = `Bạn là trợ lý AI chuyên tóm tắt tin tức bằng tiếng Việt. Hãy đọc nội dung bài báo sau và tóm tắt các thông tin quan trọng nhất.
                    Yêu cầu:
                    - Giữ nguyên tiêu đề bài báo, không viết lại tiêu đề.
                    - Chỉ tóm tắt dựa trên thông tin được cung cấp, chỉ tóm tắt trong phạm vi nội dung bài báo, các mục báo khác không tóm tắt.
                    - Không tự thêm dữ kiện, nhận định hoặc thông tin bên ngoài.
                    - Giữ chính xác tên người, địa danh, tổ chức, số liệu và thời gian.
                    - Trình bày dễ đọc bằng tiếng Việt.
                    - Chọn khoảng 3 đến 5 ý chính nếu nội dung cho phép.
                    - Không lặp lại tiêu đề trong phần tóm tắt.
                    - Không đưa ra lời mở đầu hoặc kết luận không cần thiết.

                Tiêu đề bài báo:
                ${article.title}
                Mô tả:
                ${article.summary || "Không có mô tả."}
                Nội dung bài báo:
                ${articleText}
                `;
                
    const requestBody = {
        contents: [
            {parts: [{text: prompt}, ], }, 
        ],
        generationConfig: {
            maxOutputTokens: 900,
            thinkingConfig: {
                thinkingLevel: "MINIMAL",
            },
        },
    };
    const requestStartedAt = performance.now();

    let response: Response | null = null;
    let errorData: GeminiErrorResponse | null = null;
    let attempts = 0;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
        attempts = attempt + 1;

        try {
            response = await fetch(GEMINI_API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": apiKey,
                },
                body: JSON.stringify(requestBody),
            });
        } catch (error) {
            response = null;
            if (attempt === MAX_RETRIES) {
                throw new Error(
                    "Không thể kết nối đến Gemini API. Vui lòng kiểm tra kết nối mạng và thử lại."
                );
            }

            const retryDelay = 1000 * 2 ** attempt;

            console.warn(`[AI Summary] Lỗi kết nối. Thử lại sau ${retryDelay}ms.`, error);
            await delay(retryDelay);
            continue;
        }
        if (response.ok) {
            break;
        }
        errorData = await response.json().catch(() => null);

        const retryDelay = getRetryDelay(response, errorData, attempt);
        const shouldRetry = ([408, 500, 502, 503, 504].includes(response.status) || (response.status === 429 && retryDelay !== null)) && attempt < MAX_RETRIES;

        if (!shouldRetry) {
            break;
        }
        console.warn(`[AI Summary] HTTP ${response.status}. Thử lại lần ${attempt + 1}/${MAX_RETRIES} sau ${retryDelay}ms.`);
        await delay(retryDelay ?? 1000 * 2 ** attempt);
    }
    if (!response) {
        throw new Error("Không nhận được phản hồi từ Gemini API.");
    }
    if (!response.ok) {
        const message = errorData?.error?.message || `Gemini API trả về lỗi HTTP ${response.status}`;

        if (response.status === 503) {
            throw new Error("Gemini đang quá tải. Vui lòng thử lại sau.");
        }
        throw new Error(message);
    }

    const responseReceivedAt = performance.now();
    const result = await response.json() as GeminiResponse;
    const requestCompletedAt = performance.now();

    console.log("[AI Summary]", {
        model: AI_SUMMARY_MODEL,
        articleCharacters: articleText.length,
        attempts,
        responseStatus: response.status,
        responseTime: `${((responseReceivedAt - requestStartedAt) / 1000).toFixed(2)} giây`,
        processingTime: `${((requestCompletedAt - responseReceivedAt) / 1000).toFixed(2)} giây`,
        totalTime: `${((requestCompletedAt - requestStartedAt) / 1000).toFixed(2)} giây`,
    });

    const candidate = result.candidates?.[0];
    const summary = candidate?.content?.parts?.filter((part) => !part.thought && typeof part.text === "string").map((part) => part.text || "").join("").trim();

    if (!summary) {
        if (result.promptFeedback?.blockReason) {
            throw new Error(`Gemini không thể xử lý nội dung: ${result.promptFeedback.blockReason}`);
        }
        throw new Error("AI không trả về nội dung tóm tắt.");
    }
    return summary;
}

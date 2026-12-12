import type { ArticleContent, ContentBlock } from "../types/article";

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

function getArticleText(content: ContentBlock[]): string {
    return content.map((block) => {
        switch (block.type) {
            case "paragraph":
            case "heading":
            case "quote":
                return block.text;

            case "list":
                return block.items.join("\n");

            case "image":
                return block.caption;

            default:
                return "";
        }
    }).filter(Boolean).join("\n\n");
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
                    - Chỉ tóm tắt dựa trên thông tin được cung cấp.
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

    const requestStartedAt = performance.now();

    const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [
                        {
                            text: prompt,
                        },
                    ],
                },
            ],
            generationConfig: {
                maxOutputTokens: 1200,
                thinkingConfig: {
                    thinkingLevel: "LOW",
                },
            },
        }),
    });

    const responseReceivedAt = performance.now();

    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const message =
            errorData?.error?.message ||
            `Gemini API trả về lỗi HTTP ${response.status}`;
        throw new Error(message);
    }

    const result = await response.json();
    const requestCompletedAt = performance.now();

    console.log("[AI Summary]", {
        articleCharacters: articleText.length,
        responseStatus: response.status,
        responseTime: `${((responseReceivedAt - requestStartedAt) / 1000).toFixed(2)} giây`,
        processingTime: `${((requestCompletedAt - responseReceivedAt) / 1000).toFixed(2)} giây`,
        totalTime: `${((requestCompletedAt - requestStartedAt) / 1000).toFixed(2)} giây`,
    });

    const summary = result.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("")
        .trim();

    if (!summary) {
        throw new Error("AI không trả về nội dung tóm tắt.");
    }

    return summary;
}

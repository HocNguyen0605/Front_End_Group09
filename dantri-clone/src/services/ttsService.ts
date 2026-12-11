import type { Article, ArticleContent } from "../types/article";

export const TTS_VOICES = [
    { id: "onwK4e9ZLuTAKqWW03F9", label: "Giọng Nam (Daniel)" },
    { id: "EXAVITQu4vr4xnSDxMaL", label: "Giọng Nữ (Sarah)" },
] as const;

export const DEFAULT_TTS_VOICE_ID = TTS_VOICES[0].id;
export const MAX_TTS_CHARS = 300;

interface SynthesizeArticleSpeechOptions {
    articleKey: string;
    text: string;
    voiceId: string;
    signal?: AbortSignal;
}


interface SynthesizeArticleSpeechResult {
    audioUrl: string;
    fromCache: boolean;
}

const audioCache = new Map<string, string>();
const pendingRequests = new Map<
    string,
    Promise<SynthesizeArticleSpeechResult>
>();

function truncateAtBoundary(text: string, maxChars: number): string {
    if (text.length <= maxChars) return text;

    const sliced = text.slice(0, maxChars);
    const lastSentenceEnd = Math.max(
        sliced.lastIndexOf(". "),
        sliced.lastIndexOf("! "),
        sliced.lastIndexOf("? ")
    );

    if (lastSentenceEnd > maxChars * 0.8) {
        return sliced.slice(0, lastSentenceEnd + 1).trim();
    }

    const lastSpace = sliced.lastIndexOf(" ");
    return (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export function buildArticleSpeechText(
    article: Article | null | undefined,
    articleContent: ArticleContent | null | undefined
): string {
    if (!article) return "";

    const parts: string[] = [];
    if (article.title) parts.push(article.title.trim());
    if (article.description) parts.push(article.description.trim());

    for (const block of articleContent?.content ?? []) {
        if (
            (block.type === "paragraph" ||
                block.type === "heading" ||
                block.type === "quote") &&
            block.text.trim()
        ) {
            parts.push(block.text.trim());
        } else if (block.type === "list") {
            const listText = block.items
                .map((item) => item.trim())
                .filter(Boolean)
                .join(". ");
            if (listText) parts.push(listText);
        }
    }

    const normalized = parts.join(". ").replace(/\s+/g, " ").trim();
    return truncateAtBoundary(normalized, MAX_TTS_CHARS);
}

export function getCachedSpeechUrl(
    articleKey: string,
    voiceId: string
): string | null {
    return audioCache.get(`${articleKey}::${voiceId}`) ?? null;
}

export async function synthesizeArticleSpeech({
    articleKey,
    text,
    voiceId,
    signal,
}: SynthesizeArticleSpeechOptions): Promise<SynthesizeArticleSpeechResult> {
    const cacheKey = `${articleKey}::${voiceId}`;
    const cachedUrl = audioCache.get(cacheKey);
    if (cachedUrl) {
        return { audioUrl: cachedUrl, fromCache: true };
    }

    if (!text.trim()) {
        throw new Error("Không có nội dung văn bản để đọc.");
    }

    const pendingRequest = pendingRequests.get(cacheKey);
    if (pendingRequest) return pendingRequest;

    const requestPromise = (async (): Promise<SynthesizeArticleSpeechResult> => {
        const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY?.trim();
        if (!apiKey) {
            throw new Error(
                "Chưa cấu hình VITE_ELEVENLABS_API_KEY trong file .env.local"
            );
        }

        const response = await fetch(
            `/api/tts/v1/text-to-speech/${voiceId}`,
            {
            method: "POST",
            headers: {
                    "Content-Type": "application/json",
                    Accept: "audio/mpeg",
                    "xi-api-key": apiKey,
            },
                body: JSON.stringify({
                    text,
                    model_id: "eleven_flash_v2_5",
                    language_code: "vi",
                    voice_settings: {
                        stability: 0.55,
                        similarity_boost: 0.75,
                    },
                }),
            signal,
            }
        );

        if (!response.ok) {
            let errorMessage = `Lỗi ElevenLabs (${response.status})`;
            try {
                const errorData: unknown = await response.json();
                if (typeof errorData === "object" && errorData !== null) {
                    const detail = "detail" in errorData
                        ? errorData.detail
                        : null;
                    if (typeof detail === "string") {
                        errorMessage = detail;
                    } else if (
                        typeof detail === "object" &&
                        detail !== null &&
                        "message" in detail &&
                        typeof detail.message === "string"
                    ) {
                        errorMessage = detail.message;
                    }
                }
            } catch {
                errorMessage = "ElevenLabs trả về phản hồi lỗi không hợp lệ.";
            }
            throw new Error(errorMessage);
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        audioCache.set(cacheKey, audioUrl);
        return { audioUrl, fromCache: false };
    })();

    pendingRequests.set(cacheKey, requestPromise);

    try {
        return await requestPromise;
    } finally {
        pendingRequests.delete(cacheKey);
    }
}

export const TTS_VOICES = [
    { id: "onwK4e9ZLuTAKqWW03F9", label: "Giọng Nam (Daniel)" },
    { id: "EXAVITQu4vr4xnSDxMaL", label: "Giọng Nữ (Sarah)" },
];

export const DEFAULT_TTS_VOICE_ID = TTS_VOICES[0].id;

// Số lượng kí tự mỗi lần đọc 
export const MAX_TTS_CHARS = 300;

// gọi trong phiên để không gọi lại API
const audioCache = new Map();
const pendingRequests = new Map();

// Hàm tìm khoảng ngắt hợp lý 
function truncateAtBoundary(text, maxChars) {
    if (text.length <= maxChars) return text;

    const sliced = text.slice(0, maxChars);
    // tìm khoảng ngắt xa nhất
    const lastSentenceEnd = Math.max(
        sliced.lastIndexOf(". "),
        sliced.lastIndexOf("! "),
        sliced.lastIndexOf("? ")
    );
//Nếu ngắt trước 80% số lượng kí tự thì OK 
    if (lastSentenceEnd > maxChars * 0.8) {
        return sliced.slice(0, lastSentenceEnd + 1).trim();
    }
// Nếu ko thấy khoảng ngắt thì ngăt theo khoảng trắng
    const lastSpace = sliced.lastIndexOf(" ");
    return (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trim();
}
// Tạo nội dung để đưa vào TTSpeech
export function buildArticleSpeechText(article, articleContent) {
    if (!article) return "";

    const parts = [];
    if (article.title) parts.push(article.title.trim());
    if (article.description) parts.push(article.description.trim());

    if (Array.isArray(articleContent?.content)) {
        for (const block of articleContent.content) {
            if (
                (block.type === "paragraph" ||
                    block.type === "heading" ||
                    block.type === "quote") &&
                block.text?.trim()
            ) {
                parts.push(block.text.trim());
            } else if (block.type === "list" && Array.isArray(block.items)) {
                const listText = block.items
                    .map((item) => item?.trim())
                    .filter(Boolean)
                    .join(". ");
                if (listText) parts.push(listText);
            }
        }
    }
  // thay khoảng trắng = " " (g : global , \s : whitespace)
    const normalized = parts.join(". ").replace(/\s+/g, " ").trim();
    return truncateAtBoundary(normalized, MAX_TTS_CHARS);
}

export function getCachedSpeechUrl(articleKey, voiceId) {
    return audioCache.get(`${articleKey}::${voiceId}`) || null;
}
// hàm gọi API để tạo audio từ văn bản
export async function synthesizeArticleSpeech({
    articleKey,
    text,
    voiceId,
    signal , // AbortSignal để hủy request 
}) {
    const cacheKey = `${articleKey}::${voiceId}`;
    const cachedUrl = audioCache.get(cacheKey);
    if (cachedUrl) {
        return { audioUrl: cachedUrl, fromCache: true };
    }

    const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY?.trim();
    if (!apiKey) {
        throw new Error(
            "Chưa cấu hình VITE_ELEVENLABS_API_KEY trong file .env.local"
        );
    }

    if (!text?.trim()) {
        throw new Error("Không có nội dung văn bản để đọc.");
    }

    if (pendingRequests.has(cacheKey)) {
        return pendingRequests.get(cacheKey);
    }

    const requestPromise = (async () => {
        const response = await fetch(`/api/tts/v1/text-to-speech/${voiceId}`, {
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
        });

        if (!response.ok) {
            let errorMessage = `Lỗi ElevenLabs (${response.status})`;
            try {
                const errorData = await response.json();
                const detail = errorData?.detail;
                if (typeof detail === "string") {
                    errorMessage = detail;
                } else if (detail?.message) {
                    errorMessage = detail.message;
                }
            } catch {
              
            }
            throw new Error(errorMessage);
        }

        const audioBlob = await response.blob(); // blob là đối tượng đại diện qly dlieu nhị phân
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

    const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
    const MAX_BYTES = 450;
    const STORAGE_KEY = "translationCache";

    export type Lang = "vi" | "en";

    export async function translateText(text: string, from: Lang, to: Lang): Promise<string> {
        const parts: string[] = [];
        for (const chunk of splitIntoChunks(text.trim())) {
            parts.push(await translateChunk(chunk, from, to));
        }
        return parts.join(" ");
    }

    // localStorage
    function loadCache(): Record<string, string> {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
        } catch {
            return {};
        }
    }

    function saveToCache(key: string, value: string) {
        try {
            const cache = loadCache();
            cache[key] = value;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
        } catch {
        }
    }

    const byteLength = (text: string) => new TextEncoder().encode(text).length;

    //Chuyển text vào thẻ text area
    function decodeEntities(text: string) {
        const element = document.createElement("textarea");
        element.innerHTML = text;
        return element.value;
    }

    // Chia đoạn văn thành các khúc
    function splitIntoChunks(text: string): string[] {
        const sentences = text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [text];
        const chunks: string[] = [];
        let current = "";

        for (const sentence of sentences) {
            if (byteLength(sentence) > MAX_BYTES) {
                // Câu quá dàichuyeenrn cắt theo từ
                if (current) chunks.push(current.trim());
                let part = "";
                for (const word of sentence.split(/\s+/)) {
                    if (byteLength(`${part} ${word}`) > MAX_BYTES) {
                        chunks.push(part.trim());
                        part = word;
                    } else {
                        part += ` ${word}`;
                    }
                }
                current = part;
            } else if (byteLength(current + sentence) > MAX_BYTES) {
                chunks.push(current.trim());
                current = sentence;
            } else {
                current += sentence;
            }
        }
        if (current.trim()) chunks.push(current.trim());
        return chunks.filter(Boolean);
    }

    async function translateChunk(text: string, from: Lang, to: Lang): Promise<string> {
        const key = `${from}|${to}|${text}`;

        const stored = loadCache()[key];
        if (stored) return stored;

        const params = new URLSearchParams({ q: text, langpair: `${from}|${to}` });
        const email = import.meta.env.VITE_MYMEMORY_EMAIL?.trim();
        if (email) params.set("de", email);

        const response = await fetch(`${MYMEMORY_URL}?${params}`);
        if (!response.ok) throw new Error(`Không dịch được (HTTP ${response.status})`);

        const data = await response.json();
        const translated: string = data.responseData?.translatedText ?? "";

        // Xử lý MyMemory trả 200 nhưng lỗi do hết lượt
        if (Number(data.responseStatus) !== 200 || translated.startsWith("MYMEMORY WARNING")) {
            throw new Error("Không dịch được (có thể đã hết lượt dịch miễn phí hôm nay)");
        }

        const result = decodeEntities(translated);
        saveToCache(key, result);
        return result;
    }


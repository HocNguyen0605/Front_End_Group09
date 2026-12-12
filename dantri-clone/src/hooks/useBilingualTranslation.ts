import { useEffect, useState } from "react";
import { translateText } from "../services/translationService";

// Dịch lần lượt từng đoạn Việt -> Anh
export function useBilingualTranslation(texts: string[]) {
    const [translations, setTranslations] = useState<Record<number, string>>({});
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        let ignore = false;

        (async () => {
            for (let index = 0; index < texts.length; index++) {
                if (ignore) return;
                try {
                    const english = await translateText(texts[index], "vi", "en");
                    if (!ignore) setTranslations((prev) => ({ ...prev, [index]: english }));
                } catch (err) {
                    if (!ignore) setError(err as Error);
                    return;
                }
            }
        })();

        return () => {
            ignore = true;
        };
    }, [texts]);

    return { translations, error };
}

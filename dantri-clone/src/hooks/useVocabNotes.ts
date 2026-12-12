import { useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type { VocabItem } from "../types/vocab";

const normalize = (word: string) => word.trim().toLowerCase();

export function useVocabNotes() {
    const [items, setItems] = useLocalStorage<VocabItem[]>("vocabNotes", []);

    // Sắp xếp mặc định theo bôi nhiều
    const sortedItems = useMemo(
        () => [...items].sort((a, b) => b.count - a.count),
        [items]
    );

    function findWord(word: string) {
        const id = normalize(word);
        return items.find((item) => item.id === id);
    }

    function addWord(data: Pick<VocabItem, "word" | "meaning" | "context" | "articleKey" | "articleTitle">) {
        const id = normalize(data.word);
        const now = Date.now();
        setItems((current) =>
            current.some((item) => item.id === id)
                ? current
                : [...current, { ...data, id, count: 1, createdAt: now, lastSeenAt: now }]
        );
    }

    // Xử lý bôi từ
    function paintWord(word: string) {
        const id = normalize(word);
        setItems((current) =>
            current.map((item) =>
                item.id === id ? { ...item, count: item.count + 1, lastSeenAt: Date.now() } : item
            )
        );
    }

    function removeWord(id: string) {
        setItems((current) => current.filter((item) => item.id !== id));
    }

    return { sortedItems, findWord, addWord, paintWord, removeWord };
}

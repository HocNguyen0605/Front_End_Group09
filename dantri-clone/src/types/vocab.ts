export interface VocabItem {
    id: string;
    word: string;
    meaning: string;
    count: number;
    context: string;
    articleKey: string;
    articleTitle: string;
    createdAt: number;
    lastSeenAt: number;
}
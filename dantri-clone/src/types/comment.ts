export interface ArticleComment {
    id: string;
    articleKey: string;
    authorName: string;
    authorEmail?: string;
    content: string;
    createdAt: string;
}

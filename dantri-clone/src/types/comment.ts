export const ANONYMOUS_COMMENT_NAME = "Độc giả ẩn danh";

export interface ArticleComment {
    id: string;
    articleKey: string;
    authorName: string;
    authorEmail?: string;
    isAnonymous?: boolean;
    content: string;
    createdAt: string;
}

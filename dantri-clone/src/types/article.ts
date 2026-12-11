export interface Article {
    id: string;
    title: string;
    description: string;
    imageUrl: string | null;
    sourceUrl: string;
    authors: string[];
    publishedAt: number;
    feedCategory: string;
}
export type ContentBlock =
    | { type: "paragraph"; text: string }
    | { type: "heading"; level: number; text: string }
    | { type: "image"; imageUrl: string | null; alt: string; caption: string }
    | { type: "quote"; text: string }
    | { type: "list"; ordered: boolean; items: string[] };

export interface ArticleAuthor {
    name: string;
    slug: string;
    profileUrl: string;
    avatarUrl: string | null;
}

export interface AuthorProfile {
    name: string;
    slug: string;
    profileUrl: string;
    avatarUrl: string | null;
    description: string;
    articles: Article[];
}

export interface ArticleContent {
    title: string;
    summary: string;
    authors?: ArticleAuthor[];
    content: ContentBlock[];
    stats: {
        paragraphCount: number;
        imageCount: number;
        blockCount: number;
    };
}
export type ArticleVariant =
    | "horizontal"
    | "small"
    | "compact"
    | "split"
    | "part"
    | "large"
    | "subTopic"
    | "hotNews";

export type ArticleLayout = "stack" | "grid" | "row" | "fill";
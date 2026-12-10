import ArticleCard from "../../../../components/article/ArticleCard";
import SectionTitle from "../../../../components/ui/SectionTitle";
import type { Article } from "../../../../types/article";

interface LatestNewsProps {      // NotableNewsProps cho file kia
    articles: Article[];
}

function NotableNews({ articles }: LatestNewsProps) {
    return (
        <aside>
            <SectionTitle>Tin đáng chú ý</SectionTitle>
            <div style={{ display: "grid", gap: "16px" }}>
                {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} variant="small" />
                ))}
            </div>
        </aside>
    );
}

export default NotableNews;
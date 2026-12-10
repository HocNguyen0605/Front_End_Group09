import ArticleCard from "../../../../components/article/ArticleCard";
import SectionTitle from "../../../../components/ui/SectionTitle";
import type { Article } from "../../../../types/article";
interface LatestNewsProps {
    articles: Article[];
}

function LatestNews({ articles }: LatestNewsProps) {
    return (
        <section>
            <SectionTitle>Tin mới nhất</SectionTitle>
            <div style={{ display: "grid", gap: "20px" }}>
                {articles.map((article) => (
                    <ArticleCard key={article.id} article={article} variant="horizontal" />
                ))}
            </div>
        </section>
    );
}

export default LatestNews;
import SectionTitle from "../../../../components/ui/SectionTitle";
import ArticleList from "../../../../components/article/ArticleList";
import type { Article, ArticleVariant } from "../../../../types/article";

interface ForYouNewsProps {
    articles: Article[];
    variant?: ArticleVariant;
}
// TODO -Tạm lấy tin mới, chưa áp dụng các xử lý để lấy đúng cái cần
function ForYouNews({ articles, variant = "small" }: ForYouNewsProps) {
    return (
        <section>
            <SectionTitle className={"title-custom"}>Tin cho bạn</SectionTitle>
            <ArticleList articles={articles} variant={variant}/>
        </section>
    );
}

export default ForYouNews;
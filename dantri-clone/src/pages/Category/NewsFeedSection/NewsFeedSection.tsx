import ArticleList from "../../../components/article/ArticleList";
import HighlightSidebar from "../HighlightSidebar/HighlightSidebar";
import NavigationPage from "../NavigationPage/NavigationPage";
import DateRangePicker from "../DateRangePicker/DateRangePicker";
import styles from "./NewsFeedSection.module.css";
import type { Article } from "../../../types/article";
import Advertisement from "../Advertisement/Advertisement";

interface NewsFeedSectionProps {
    articles?: Article[];
    highlightArticles?: Article[];
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

function NewsFeedSection({ articles = [], highlightArticles = [], currentPage = 1, totalPages = 1, onPageChange }: NewsFeedSectionProps) {
    const isPaginatedPage = currentPage > 1;

    return (
        <section className={`${styles.section} ${isPaginatedPage? styles.paginatedSection: "" }`}>
            <div className={styles.newsFeed}>
                <ArticleList
                    articles={articles}
                    variant="horizontal"
                    layout="stack"
                    emptyText="Chưa có bài viết trong chuyên mục này."
                    context="category"
                />
                {articles.length > 0 && (
                    <div className={styles.feedControls}>
                        <NavigationPage
                            currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange ?? (() => {})}/>
                        <DateRangePicker />
                    </div>
                )}
            </div>

             {isPaginatedPage ? (
                <div className={styles.advertisement}>
                    <Advertisement title="QUẢNG CÁO" variant="featured" />
                </div>
            ) : (
                <div className={styles.highlight}>
                    <HighlightSidebar articles={highlightArticles} />
                </div>
            )}
        </section>
    )
}

export default NewsFeedSection;
import ArticleList from "../../../components/article/ArticleList";
import HighlightSidebar from "../HighlightSidebar/HighlightSidebar";
import NavigationPage from "../NavigationPage/NavigationPage";
import DateRangePicker from "../DateRangePicker/DateRangePicker";
import type { DateRange } from "../DateRangePicker/DateRangePicker";
import { FiCalendar } from "react-icons/fi";
import styles from "./NewsFeedSection.module.css";
import type { Article } from "../../../types/article";
import Advertisement from "../Advertisement/Advertisement";

interface NewsFeedSectionProps {
    articles?: Article[];
    highlightArticles?: Article[];
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onDateRangeConfirm?: (range: DateRange) => void;
    isDateMode?: boolean;
    dateRange?: DateRange | null;
    emptyText?: string;
}

function formatDate(date : Date): string {
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
}

function NewsFeedSection({articles = [], highlightArticles = [], currentPage = 1, totalPages = 1, onPageChange, onDateRangeConfirm, isDateMode = false, dateRange = null, emptyText = "Chưa có bài viết trong chuyên mục này." }: NewsFeedSectionProps) {
    const isPaginatedPage = !isDateMode && currentPage > 1;

    return (
        <section className={`${styles.section} ${isPaginatedPage? styles.paginatedSection: "" }`}>
            <div className={styles.newsFeed}>
                {isDateMode && dateRange && (
                    <div className={styles.dateRangeLabel}>
                        <FiCalendar aria-hidden="true"/>
                        <span>{formatDate(dateRange.startDate)} đến{" "} {formatDate(dateRange.endDate)}</span>
                    </div>
                )}
                <ArticleList
                    articles={articles}
                    variant="horizontal"
                    layout="stack"
                    emptyText={emptyText}
                    context="category"
                />
                
                <div className={styles.feedControls}>
                    {articles.length > 0 && (
                        <NavigationPage currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange}/>
                    )}
                    <DateRangePicker onConfirm={onDateRangeConfirm}/>
                </div>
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
    );
}

export default NewsFeedSection;
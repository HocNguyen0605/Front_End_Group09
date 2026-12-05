import ArticleList from "../../../components/article/ArticleList";
import HighlightSidebar from "../HighlightSidebar/HighlightSidebar";
import NavigationPage from "../NavigationPage/NavigationPage.jsx";
import DateRangePicker from "../DateRangePicker/DateRangePicker.jsx";
import styles from "./NewsFeedSection.module.css";

function NewsFeedSection({articles = [], highlightArticles = [],}) {
    return (
        <section className={styles.section}>
            <div className={styles.newsFeed}>
                <h2 className={styles.heading}>TIN TỨC MỚI</h2>
                <ArticleList
                    articles={articles}
                    variant="horizontal"
                    layout="stack"
                    emptyText="Chưa có bài viết trong chuyên mục này."
                />
                {articles.length > 0 && (
                    <div className={styles.feedControls}>
                        <NavigationPage initialPage={4} totalPages={5}/>
                        <DateRangePicker />
                    </div>
                )}
            </div>
            <div className={styles.highlight}>
                <HighlightSidebar articles={highlightArticles}/>
            </div>
        </section>
    )
}

export default NewsFeedSection;
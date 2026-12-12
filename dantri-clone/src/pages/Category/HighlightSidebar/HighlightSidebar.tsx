 import ArticleCard from "../../../components/article/ArticleCard";
import ArticleList from "../../../components/article/ArticleList";
import Advertisement from "../Advertisement/Advertisement";
import styles from "./HighlightSidebar.module.css";
 import type { Article } from "../../../types/article";

 interface HighlightSidebarProps {
     articles?: Article[];
 }
function HighlightSidebar({articles = [] }:HighlightSidebarProps) {
    const mainArticle: Article | undefined  = articles[0];
    const otherArticles = articles.slice(1);
    
    return (
        <aside className={styles.sidebar}>
            <h2 className={styles.heading}>TIÊU ĐIỂM</h2>
            {mainArticle ? (
                <div className={styles.mainArticle}>
                    <ArticleCard article={mainArticle} variant="large" showDescription={false} context="category"/>
                </div>
            ) : (
                <p className={styles.empty}>
                    Chưa có bài viết tiêu điểm
                </p>
            )}

            {otherArticles.length > 0 && (
                <div className={styles.otherArticles}>
                    <ArticleList articles={otherArticles} variant="split" layout="stack" context="category"/>
                </div>
            )}

            <Advertisement title="QUẢNG CÁO" variant="sidebar"/>
        </aside>
    )
}

export default  HighlightSidebar;
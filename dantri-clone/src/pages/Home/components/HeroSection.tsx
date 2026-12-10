import ArticleCard from "../../../components/article/ArticleCard";
import ArticleList from "../../../components/article/ArticleList";
import styles from "./HeroSection.module.css";
import type { Article } from "../../../types/article";

interface HeroSectionProps {
    main: Article;
    left?: Article[];
    right?: Article[];
}
function HeroSection({ main, left = [], right = [] }: HeroSectionProps) {
    return (
        <section className={styles.hero}>
            <div className={styles.left}>
                <ArticleList articles={left} variant="small" />
            </div>

            <div className={styles.center}>
                <ArticleCard article={main} variant="large" />
            </div>

            <div className={styles.right}>
                <ArticleList articles={right} variant="compact" />
            </div>
        </section>
    );
}

export default HeroSection;
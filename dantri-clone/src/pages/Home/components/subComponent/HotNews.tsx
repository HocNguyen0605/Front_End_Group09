import styles from "./HotNews.module.css";
import ArticleList from "../../../../components/article/ArticleList";
import type { Article } from "../../../../types/article";

interface HotNewsProps {
    articles?: Article[];
}
function HotNews({ articles = [] }: HotNewsProps){

    return(
          <div className={styles.block}>
              <h2 className={styles.heading}>TIN HAY</h2>
              <ArticleList articles={articles} variant={"hotNews"} layout={"row"}/>
          </div>
    )
}
export default HotNews
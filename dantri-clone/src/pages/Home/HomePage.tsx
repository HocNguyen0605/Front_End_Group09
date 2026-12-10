import { CATEGORIES } from "../../config/categories";
import HeroSection from "./components/HeroSection";
import { useFetchRss } from "../../hooks/useFetchRss";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import SecondSection from "./components/SecondSection";
import styles from "./HomePage.module.css";
import ThirdSection from "./components/subComponent/ThirdSection";
import type { Article } from "../../types/article";

function HomePage() {
  const homeCategory = CATEGORIES.find((category) => category.slug === "trang-chu");
  const{articles, loading, error,} = useFetchRss(homeCategory?.rss);

  if (loading) {
    return <Loading message="Đang tải tin tức..." />;
  }

  if (error) {
    return <ErrorMessage message={`Có lỗi xảy ra: ${error.message}`} />;
  }

  if (articles.length === 0){
    return <p>Chưa có bài viết.</p>
  };

  const main = articles[0];
  const left:Article[] = articles.slice(1, 3);
  const right:Article[] = articles.slice(3, 7);
  const latest_section2:Article[] = articles.slice(7, 17);
  const latest_section3:Article[] = articles.slice(17, 41);
  return (
      <div className={"container"}>
        <HeroSection main={main} left={left} right={right} />
        <SecondSection article={latest_section2} />
        <ThirdSection article={latest_section3}/>
        </div>
  );
}
export default HomePage;
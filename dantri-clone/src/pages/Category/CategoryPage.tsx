import { useState } from "react";
import { useParams } from "react-router-dom";
import { CATEGORIES } from "../../config/categories";
import { useFetchRss } from "../../hooks/useFetchRss";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import CategoryHeader from "../../pages/Category/CategoryHeader/CategoryHeader";
import FeaturedSection from "../../pages/Category/FeaturedSection/FeaturedSection";
import NewsFeedSection from "../../pages/Category/NewsFeedSection/NewsFeedSection";
import styles from "./CategoryPage.module.css";

const PAGE_ONE_SIZE = 13;
const PAGE_SIZE = 20;

interface CategoryPageContentProps {
    slug?: string;
}

function CategoryPage() {
    const {slug} = useParams();
    
    return(
        <CategoryPageContent key={slug?? "Không tìm thấy thông tin"} slug={slug}/>
    );
}

function CategoryPageContent({ slug }: CategoryPageContentProps) {
    const [selectedPage, setSelectedPage] = useState(1);
    const currentCategory = CATEGORIES.find((item) => item.slug === slug);
    const {articles, loading, error} = useFetchRss(currentCategory?.rss);

    if(!currentCategory) {
        return (
            <section className="container">
                <h1>Không tìm thấy chuyên mục</h1>
            </section>
        );
    }

    const articleList = articles || [];
    const featuredArticles = articleList.slice(0, 7);
    const highlightArticles = articleList.slice(7, 12);
    const feedArticles = articleList.slice(12);
    const totalPages = 1 + Math.ceil(Math.max(0, feedArticles.length - PAGE_ONE_SIZE) / PAGE_SIZE);
    const currentPage = Math.min(selectedPage, totalPages);
    const startIndex  = currentPage === 1? 0: PAGE_ONE_SIZE + (currentPage - 2) * PAGE_SIZE;
    const currentFeedArticles = currentPage === 1? feedArticles.slice(0, PAGE_ONE_SIZE): feedArticles.slice(startIndex, startIndex + PAGE_SIZE);
    const handlePageChange = (page: number) => {
        if(page < 1 || page > totalPages || page === currentPage) {
            return;
        }
        setSelectedPage(page);
    };

    return (
        <main className={`container ${styles.page}`}>
            <CategoryHeader category={currentCategory} />
            <div className={styles.content}> 
                {loading && <Loading />}
                {!loading && error && (
                    <ErrorMessage message={`Có lỗi xảy ra: ${error.message}`}/>
                    )}
                {!loading && !error && articleList.length === 0 &&(
                    <p className={styles.empty}>Chưa có bài viết trong chuyên mục này. </p>
                    )}
                {!loading && !error && articleList.length > 0 && (
                        <>
                            {currentPage === 1 && (
                                <FeaturedSection articles={featuredArticles}/>
                            )}
                            <NewsFeedSection articles={currentFeedArticles} highlightArticles={
                                    currentPage === 1? highlightArticles: []
                                }
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </>
                    )}
            </div>
        </main>
    );
}  

export default CategoryPage;
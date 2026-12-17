import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { CATEGORIES } from "../../config/categories";
import { useFetchRss } from "../../hooks/useFetchRss";
import { getRssByDate } from "../../services/getRss";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import CategoryHeader from "../../pages/Category/CategoryHeader/CategoryHeader";
import FeaturedSection from "../../pages/Category/FeaturedSection/FeaturedSection";
import NewsFeedSection from "../../pages/Category/NewsFeedSection/NewsFeedSection";
import type { DateRange } from "./DateRangePicker/DateRangePicker";
import styles from "./CategoryPage.module.css";
import SubcategoryHighlights from "./SubcategoryHighlights/SubcategoryHighlights";
import CategoryMedia from "./CategoryMedia/CategoryMedia";

const PAGE_ONE_SIZE = 13;
const PAGE_SIZE = 20;
const DATE_HIGHLIGHT_SIZE = 5;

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
    const [selectedDatePage, setSelectedDatePage] = useState(1);
    const [dateRange, setDateRange] = useState<DateRange | null>(null);
    const [searchParams] = useSearchParams();
    const isSubcategoryPage = searchParams.has("subcategory");
    const currentCategory = CATEGORIES.find((item) => item.slug === slug);
    const {articles, loading, error} = useFetchRss(currentCategory?.rss);
    const articleList = articles;
    // Lọc Rss theo khoảng ngày được chọn
    const dateArticles = dateRange ? getRssByDate(articleList, dateRange) : [];

    if(!currentCategory) {
        return (
            <section className="container">
                <h1>Không tìm thấy chuyên mục</h1>
            </section>
        );
    }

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
    const dateHighlightArticles = dateArticles.slice(
        0,
        DATE_HIGHLIGHT_SIZE
    );
    const dateFeedArticles = dateArticles.slice(
        DATE_HIGHLIGHT_SIZE
    );
    const dateTotalPages = 1 + Math.ceil(Math.max(0, dateFeedArticles.length - PAGE_ONE_SIZE) / PAGE_SIZE);

    const dateCurrentPage = Math.min(selectedDatePage,  dateTotalPages);
    const dateStartIndex = dateCurrentPage === 1 ? 0 : PAGE_ONE_SIZE + (dateCurrentPage - 2) * PAGE_SIZE;
    const currentDateFeedArticles =
        dateCurrentPage === 1
            ? dateFeedArticles.slice(0, PAGE_ONE_SIZE)
            : dateFeedArticles.slice(dateStartIndex, dateStartIndex + PAGE_SIZE);
    const handleDatePageChange = (page: number) => {
        if (page < 1 || page > dateTotalPages || page === dateCurrentPage) {
            return;
        }
        setSelectedDatePage(page);
    };
    const handleDateRangeConfirm = (range: DateRange) => {
        setDateRange(range);
        setSelectedDatePage(1);
    };
    
    return (
        <main className={`container ${styles.page}`}>
            <CategoryHeader category={currentCategory} defaultFirstChild={dateRange !== null}/>
            <div className={styles.content}>
                {dateRange ? (
                    <NewsFeedSection
                        articles={currentDateFeedArticles}
                        highlightArticles={dateHighlightArticles}
                        currentPage={dateCurrentPage}
                        totalPages={dateTotalPages}
                        onPageChange={handleDatePageChange}
                        onDateRangeConfirm={handleDateRangeConfirm}
                        isDateMode={true}
                        dateRange={dateRange}
                        emptyText="Không còn bài viết khác trong khoảng thời gian đã chọn."
                    />
                ) : (
                <>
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
                                onDateRangeConfirm={handleDateRangeConfirm}
                            />
                        </>
                    )}
                    </>
                )}
                {!isSubcategoryPage && !loading && !error && articleList.length > 0 && currentCategory.children && currentCategory.children.length > 0 && (
                    <>
                    <SubcategoryHighlights category={currentCategory} articles={articleList} />
                    <CategoryMedia />
                    </>
                )}
            </div>
        </main>
    );
}  

export default CategoryPage;
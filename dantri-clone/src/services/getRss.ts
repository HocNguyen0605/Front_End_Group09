import type { Article } from "../types/article";

export interface RssDateRange{
    startDate: Date;
    endDate: Date;
}

function getStartOfDay(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function getStartOfNextDay(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
}

export function getRssByDate(articles: Article[], range: RssDateRange):Article[] {
    const { startDate, endDate } = range;

    if(!(startDate instanceof Date) || !(endDate instanceof Date)
        || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())){
        throw new Error("Vui lòng chọn khoảng thời gian hợp lệ.");
    }

    const startTime = getStartOfDay(startDate);
    const endTime = getStartOfNextDay(endDate);

    if(startTime >= endTime) {
        throw new Error("Ngày bắt đầu phải nhỏ hơn ngày kết thúc.");
    }

    const endTimeExclusive = getStartOfNextDay(endDate);
    
    return articles.filter((article) => {
        const publishedAt = article.publishedAt;

        return (
            Number.isFinite(publishedAt) &&
            publishedAt >= startTime &&
            publishedAt < endTimeExclusive
        );
    });
}
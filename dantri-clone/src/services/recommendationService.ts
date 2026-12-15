import rulesData from "../data/rules.json";

interface Rule {
    if: string[];
    then: string;
    support: number;
    confidence: number;
    lift: number;
}

const rules: Rule[] = rulesData;

export interface RecommendedCategory {
    category: string;
    because: string[];
    lift: number;
    confidence: number;
}

// chuyên mục người dùng đã đọc hôm nay
export function getRecommendedCategories(readCategories: Set<string>, limit = 3): RecommendedCategory[] {
    const best = new Map<string, RecommendedCategory>();

    for (const rule of rules) {
        if (readCategories.has(rule.then)) continue;
        if (!rule.if.every((item) => readCategories.has(item))) continue;

        // Giữ luật có lift cao nhất
        const existing = best.get(rule.then);
        if (!existing || rule.lift > existing.lift) {
            best.set(rule.then, {
                category: rule.then,
                because: rule.if,
                lift: rule.lift,
                confidence: rule.confidence,
            });
        }
    }

    return [...best.values()]
        .sort((a, b) => b.lift - a.lift || b.confidence - a.confidence)
        .slice(0, limit);
}
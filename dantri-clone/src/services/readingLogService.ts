// Ghi lịch sử đọc: lưu localStorage trước, sau đó đồng bộ dần lên Firebase
const LOGS_KEY = "readingLogs";
const USER_KEY = "readerId";
const MAX_LOGS = 1000;

export interface ReadingLog {
    userId: string;
    date: string;
    category: string;
    articleId: string;
    synced: boolean;
}

const hasFirebase = Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID &&
    import.meta.env.VITE_FIREBASE_APP_ID
);

function getUserId(): string {
    try {
        let id = localStorage.getItem(USER_KEY);
        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem(USER_KEY, id);
        }
        return id;
    } catch {
        return "anonymous";
    }
}

// theo giờ địa phương
export function getTodayString(date = new Date()) {
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${mm}-${dd}`;
}

function loadLogs(): ReadingLog[] {
    try {
        return JSON.parse(localStorage.getItem(LOGS_KEY) ?? "[]");
    } catch {
        return [];
    }
}

function saveLogs(logs: ReadingLog[]) {
    try {
        localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(-MAX_LOGS)));
    } catch {
    }
}

const logKey = (log: ReadingLog) => `${log.userId}|${log.date}|${log.articleId}`;

// Ghi 1 lượt đọc
export function logReading(articleId: string, category: string) {
    const userId = getUserId();
    const date = getTodayString();
    const logs = loadLogs();

    if (logs.some((log) => log.userId === userId && log.date === date && log.articleId === articleId)) {
        return;
    }

    logs.push({ userId, date, category, articleId, synced: false });
    saveLogs(logs);
    void syncPendingLogs();
}

// Các chuyên mục đã đọc trong hôm nay
export function getCategoriesReadToday(): Set<string> {
    const today = getTodayString();
    return new Set(loadLogs().filter((log) => log.date === today).map((log) => log.category));
}

// Gửi các lượt đọc chưa đồng bộ lên Firebase
let isSyncing = false;

export async function syncPendingLogs() {
    if (!hasFirebase || isSyncing) return;

    const pending = loadLogs().filter((log) => !log.synced).slice(0, 50);
    if (pending.length === 0) return;

    isSyncing = true;
    try {
        // Chỉ tải thư viện Firebase khi thật sự cần gửi
        const { sendReadingLog } = await import("./firebase");
        const sent = new Set<string>();

        for (const log of pending) {
            try {
                await sendReadingLog(log);
                sent.add(logKey(log));
            } catch {
                break;
            }
        }

        if (sent.size > 0) {
            const fresh = loadLogs().map((log) =>
                sent.has(logKey(log)) ? { ...log, synced: true } : log
            );
            saveLogs(fresh);
        }
    } finally {
        isSyncing = false;
    }
}
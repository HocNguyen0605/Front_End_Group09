import { initializeApp } from "firebase/app";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore";
import type { ReadingLog } from "./readingLogService";

const app = initializeApp({
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

const db = getFirestore(app);

// Mỗi lượt đọc lưu 1 row
export async function sendReadingLog(log: ReadingLog) {
    await addDoc(collection(db, "reading_logs"), {
        userId: log.userId,
        date: log.date,
        category: log.category,
        articleId: log.articleId,
        createdAt: serverTimestamp(),
    });
}
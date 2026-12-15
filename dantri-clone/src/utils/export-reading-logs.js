import { readFileSync, writeFileSync } from "node:fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const key = JSON.parse(readFileSync(new URL("./serviceAccountKey.json", import.meta.url), "utf8"));
initializeApp({ credential: cert(key) });

const snapshot = await getFirestore().collection("reading_logs").get();

const rows = [["user_id", "date", "category", "article_id"]];
snapshot.forEach((doc) => {
    const d = doc.data();
    rows.push([d.userId, d.date, d.category, d.articleId]);
});

const csv = rows
    .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");

writeFileSync("reading_logs.csv", "\ufeff" + csv, "utf8");
console.log(`Đã xuất ${rows.length - 1} lượt đọc vào reading_logs.csv`);
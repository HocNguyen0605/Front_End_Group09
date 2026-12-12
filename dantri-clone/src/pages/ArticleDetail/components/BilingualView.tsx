import { useEffect, useMemo, useRef, useState } from "react";
import { FiBook } from "react-icons/fi";
import { useBilingualTranslation } from "../../../hooks/useBilingualTranslation";
import { useVocabNotes } from "../../../hooks/useVocabNotes";
import { translateText } from "../../../services/translationService";
import type { ContentBlock } from "../../../types/article";
import VocabNotePanel from "./VocabNotePanel";
import styles from "./BilingualView.module.css";

interface BilingualViewProps {
    blocks: ContentBlock[];
    articleKey: string;
    articleTitle: string;
}

// Chuyển content thành các hàng
type RowTag = "p" | "h2" | "h3" | "blockquote";
interface Row {
    text: string;
    tag: RowTag;
}

function buildRows(blocks: ContentBlock[]): Row[] {
    const rows: Row[] = [];
    for (const block of blocks) {
        if (block.type === "paragraph") {
            rows.push({ text: block.text, tag: "p" });
        } else if (block.type === "heading"){
            rows.push({ text: block.text, tag: block.level === 3 ? "h3" : "h2" });
        }else if (block.type === "quote"){
            rows.push({ text: block.text, tag: "blockquote" });
        } else if (block.type === "list"){
            block.items.forEach((item) => rows.push({ text: item, tag: "p" }));
        }
    }
    return rows.filter((row) => row.text.trim());
}

// Xử lý từ bôi đen
interface Range {
    start: number;
    end: number;
}

// Bỏ dấu câu ở hai đầu
const cleanWord = (text: string) =>
    text
        .trim()
        .replace(/^[.,!?;:"'()\[\]]+|[.,!?;:"'()\[\]]+$/g, "");

// Tìm nghĩa trong đoạn tiếng Việt
function findMeaningRange(vietnameseText: string, meaning: string): Range | null {
    const haystack = vietnameseText.toLowerCase();
    const candidates = [
        meaning.trim(),
        ...meaning.split(/\s+/).filter((part) => part.length >= 4).sort((a, b) => b.length - a.length),
    ];
    for (const candidate of candidates) {
        const start = haystack.indexOf(candidate.toLowerCase());
        if (start !== -1) return { start, end: start + candidate.length };
    }
    return null;
}

// Lấy câu tiếng Anh chứa từ để làm ví dụ
function getSentence(text: string, word: string) {
    const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text];
    const found = sentences.find((sentence) => sentence.toLowerCase().includes(word.toLowerCase()));
    return (found ?? text).trim();
}

function HighlightedText({ text, range }: { text: string; range: Range | null }) {
    if (!range) return <>{text}</>;
    return (
        <>
            {text.slice(0, range.start)}
            <mark className={styles.mark}>{text.slice(range.start, range.end)}</mark>
            {text.slice(range.end)}
        </>
    );
}

//  Component
interface WordSelection {
    id: number;
    word: string;
    row: number;
    x: number;
    y: number;
    status: "loading" | "done" | "error";
    meaning: string;
    range: Range | null;
}

function BilingualView({ blocks, articleKey, articleTitle }: BilingualViewProps) {
    const rows = useMemo(() => buildRows(blocks), [blocks]);
    const texts = useMemo(() => rows.map((row) => row.text), [rows]);
    const { translations, error } = useBilingualTranslation(texts);
    const { sortedItems, findWord, addWord, paintWord, removeWord } = useVocabNotes();

    const [selection, setSelection] = useState<WordSelection | null>(null);
    const [isNoteOpen, setIsNoteOpen] = useState(false);
    const requestId = useRef(0);
    const toolbarRef = useRef<HTMLDivElement>(null);

    // Ẩn thanh công cụ khi click ra ngoài
    useEffect(() => {
        if (!selection) return;

        const clear = () => setSelection(null);
        function handleMouseDown(event: MouseEvent) {
            if (!toolbarRef.current?.contains(event.target as Node)) clear();
        }

        document.addEventListener("mousedown", handleMouseDown);
        window.addEventListener("scroll", clear, { passive: true });
        return () => {
            document.removeEventListener("mousedown", handleMouseDown);
            window.removeEventListener("scroll", clear);
        };
    }, [selection]);

    // Người dùng thả chuột sau khi bôi đen ở cột tiếng Anh
    function handleEnglishMouseUp() {
        const browserSelection = window.getSelection();
        if (!browserSelection || browserSelection.rangeCount === 0 || browserSelection.isCollapsed) return;

        const word = cleanWord(browserSelection.toString());
        if (!word || word.length > 40 || word.split(" ").length > 4) return;

        const range = browserSelection.getRangeAt(0);
        const node = range.commonAncestorContainer;
        const element = node instanceof Element ? node : node.parentElement;
        const rowElement = element?.closest<HTMLElement>("[data-row]");
        if (!rowElement) return;

        const row = Number(rowElement.dataset.row);
        const rect = range.getBoundingClientRect();
        const id = ++requestId.current;
        const base = { id, word, row, x: rect.left + rect.width / 2, y: rect.bottom + 8 };

        // Xử lý từ đã có trong sổ
        const existing = findWord(word);
        if (existing) {
            paintWord(word);
            setSelection({
                ...base,
                status: "done",
                meaning: existing.meaning,
                range: findMeaningRange(rows[row].text, existing.meaning),
            });
            return;
        }

        // Xử lý từ mới
        setSelection({ ...base, status: "loading", meaning: "", range: null });
        translateText(word, "en", "vi")
            .then((meaning) => {
                if (requestId.current !== id) return;
                setSelection((current) =>
                    current?.id === id
                        ? { ...current, status: "done", meaning, range: findMeaningRange(rows[row].text, meaning) }
                        : current
                );
            })
            .catch(() => {
                setSelection((current) => (current?.id === id ? { ...current, status: "error" } : current));
            });
    }

    function handleSave() {
        if (!selection || selection.status !== "done") return;

        const vietnameseText = rows[selection.row].text;
        const meaning = selection.range
            ? vietnameseText.slice(selection.range.start, selection.range.end)
            : selection.meaning;

        addWord({
            word: selection.word,
            meaning,
            context: getSentence(translations[selection.row] ?? "", selection.word),
            articleKey,
            articleTitle,
        });
        setSelection(null);
        window.getSelection()?.removeAllRanges();
    }

    const saved = selection ? findWord(selection.word) : undefined;

    return (
        <div className={styles.wrapper}>
            <div className={styles.toolbar}>
                {error && <p role="alert" className={styles.error}>{error.message}</p>}
                <button type="button" className={styles.noteButton} onClick={() => setIsNoteOpen(true)}>
                    <FiBook aria-hidden="true" /> Sổ từ vựng ({sortedItems.length})
                </button>
            </div>

            <div className={`${styles.row} ${styles.headRow}`}>
                <span>Tiếng Việt</span>
                <span>English <small>(bôi đen từ để tra nghĩa)</small></span>
            </div>

            {rows.map((row, index) => {
                const Tag = row.tag;
                return (
                    <div key={index} className={styles.row}>
                        <Tag className={styles.cell}>
                            <HighlightedText
                                text={row.text}
                                range={selection?.row === index ? selection.range : null}
                            />
                        </Tag>
                        <Tag className={`${styles.cell} ${styles.english}`} data-row={index} lang="en" onMouseUp={handleEnglishMouseUp}>
                            {translations[index] ?? <span className={styles.pending}>Đang dịch...</span>}
                        </Tag>
                    </div>
                );
            })}

            {/* Thanh nổi hiện ngay dưới từ vừa bôi đen */}
            {selection && (
                <div
                    ref={toolbarRef}
                    className={styles.popup}
                    style={{ top: selection.y, left: selection.x }}
                    role="dialog"
                    aria-label="Tra từ"
                >
                    <strong>{selection.word}</strong>
                    {selection.status === "loading" && <span>Đang tra nghĩa...</span>}
                    {selection.status === "error" && <span>Không tra được nghĩa</span>}
                    {selection.status === "done" && (
                        <>
                            <span>→ {selection.meaning}</span>
                            <small>
                                {selection.range
                                    ? "Đã tô vàng trong bản tiếng Việt"
                                    : "Không thấy nghĩa này trong đoạn tiếng Việt"}
                            </small>
                            {saved ? (
                                <small className={styles.savedNote}>Đã có trong sổ · bôi {saved.count} lần</small>
                            ) : (
                                <button type="button" onClick={handleSave}>Lưu từ</button>
                            )}
                        </>
                    )}
                </div>
            )}

            {isNoteOpen && (
                <VocabNotePanel items={sortedItems} onRemove={removeWord} onClose={() => setIsNoteOpen(false)} />
            )}
        </div>
    );
}

export default BilingualView;

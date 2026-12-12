import { FiTrash2, FiX } from "react-icons/fi";
import type { VocabItem } from "../../../types/vocab";
import styles from "./VocabNotePanel.module.css";

interface VocabNotePanelProps {
    items: VocabItem[];
    onRemove: (id: string) => void;
    onClose: () => void;
}

function VocabNotePanel({ items, onRemove, onClose }: VocabNotePanelProps) {
    return (
        <aside className={styles.panel} aria-label="Sổ từ vựng">
            <header className={styles.header}>
                <h2>Sổ từ vựng ({items.length})</h2>
                <button type="button" onClick={onClose} aria-label="Đóng sổ từ vựng">
                    <FiX />
                </button>
            </header>

            {items.length === 0 ? (
                <p className={styles.empty}>
                    Chưa có từ nào. Hãy bôi đen một từ ở cột tiếng Anh rồi bấm “Lưu từ”.
                </p>
            ) : (
                <ol className={styles.list}>
                    {items.map((item) => (
                        <li key={item.id} className={styles.item}>
                            <div className={styles.top}>
                                <strong className={styles.word}>{item.word}</strong>
                                <span className={styles.count} title="Số lần bạn đã bôi đen từ này">
                                    ×{item.count}
                                </span>
                                <button
                                    type="button"
                                    className={styles.remove}
                                    onClick={() => onRemove(item.id)}
                                    aria-label={`Xóa từ ${item.word}`}
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                            <p className={styles.meaning}>{item.meaning}</p>
                            {item.context && <p className={styles.context}>“{item.context}”</p>}
                            <span className={styles.source}>{item.articleTitle}</span>
                        </li>
                    ))}
                </ol>
            )}
        </aside>
    );
}

export default VocabNotePanel;

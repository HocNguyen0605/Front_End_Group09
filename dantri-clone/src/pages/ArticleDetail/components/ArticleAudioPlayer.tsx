import { useArticleAudio } from "../../../hooks/useArticleAudio";
import { TTS_VOICES } from "../../../services/ttsService";
import {
    FiChevronDown,
    FiMic,
    FiPause,
    FiPlay,
} from "react-icons/fi";
import type { CSSProperties } from "react";
import styles from "./ArticleAudioPlayer.module.css";

interface ArticleAudioPlayerProps {
    articleKey: string;
    text: string;
    disabled?: boolean;
}

function formatRemainingTime(
    seconds: number,
    hasDuration: boolean
): string {
    if (!hasDuration) return "-00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `-${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function ArticleAudioPlayer({
    articleKey,
    text,
    disabled = false,
}: ArticleAudioPlayerProps) {
    const {
        selectedVoice,
        isPlaying,
        isLoading,
        duration,
        currentTime,
        remainingSeconds,
        error,
        togglePlay,
        seek,
        changeVoice,
    } = useArticleAudio({ articleKey, text, disabled });

    const progressPercent =
        duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    const progressStyle = {
        "--progress": `${progressPercent}%`,
    } as CSSProperties;

    return (
        <div className={styles.wrapper}>
            <div className={styles.player} aria-label="Trình đọc báo bằng giọng nói">
                <button
                    type="button"
                    className={styles.playButton}
                    onClick={togglePlay}
                    disabled={disabled || isLoading || !text}
                    aria-label={isPlaying ? "Tạm dừng đọc bài" : "Nghe đọc bài viết"}
                    title={isPlaying ? "Tạm dừng" : "Nghe bài viết"}
                >
                    {isLoading ? (
                        <span className={styles.spinner} aria-hidden="true" />
                    ) : isPlaying ? (
                        <FiPause aria-hidden="true" />
                    ) : (
                        <FiPlay className={styles.playIcon} aria-hidden="true" />
                    )}
                </button>

                <input
                    type="range"
                    className={styles.slider}
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={duration ? currentTime : 0}
                    disabled={!duration}
                    onChange={(event) => seek(Number(event.target.value))}
                    aria-label="Tiến độ đọc bài viết"
                    style={progressStyle}
                />

                <span className={styles.time}>
                    {formatRemainingTime(remainingSeconds, duration > 0)}
                </span>

                <span className={styles.divider} aria-hidden="true" />

                <label className={styles.voiceSelectWrap}>
                    <FiMic className={styles.micIcon} aria-hidden="true" />
                    <select
                        className={styles.voiceSelect}
                        value={selectedVoice}
                        onChange={(event) => changeVoice(event.target.value)}
                        aria-label="Chọn giọng đọc"
                    >
                        {TTS_VOICES.map((voice) => (
                            <option key={voice.id} value={voice.id}>
                                {voice.label}
                            </option>
                        ))}
                    </select>
                    <FiChevronDown
                        className={styles.chevronIcon}
                        aria-hidden="true"
                    />
                </label>
            </div>

            {error && (
                <p className={styles.errorText} role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

export default ArticleAudioPlayer;

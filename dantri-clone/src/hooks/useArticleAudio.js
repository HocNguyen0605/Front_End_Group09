import { useCallback, useEffect, useRef, useState } from "react";
import {
    DEFAULT_TTS_VOICE_ID,
    getCachedSpeechUrl,
    synthesizeArticleSpeech,
} from "../services/ttsService";

export function useArticleAudio({ articleKey, text, disabled = false }) {
    const audioRef = useRef(null);
    const abortControllerRef = useRef(null);
    const loadedKeyRef = useRef(null);

    const [selectedVoice, setSelectedVoice] = useState(DEFAULT_TTS_VOICE_ID);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [error, setError] = useState(null);

    const stopCurrentAudio = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.removeAttribute("src");
            audioRef.current.load();
        }
        loadedKeyRef.current = null;
        setIsPlaying(false);
        setIsLoading(false);
        setCurrentTime(0);
        setDuration(0);
    }, []);

    // Dừng và reset khi chuyển sang bài viết khác hoặc unmount
    useEffect(() => {
        setError(null);
        stopCurrentAudio();

        return () => {
            stopCurrentAudio();
        };
    }, [articleKey, stopCurrentAudio]);

    const attachAudioListeners = useCallback((audio) => {
        audio.onloadedmetadata = () => {
            if (Number.isFinite(audio.duration)) {
                setDuration(audio.duration);
            }
        };
        audio.ontimeupdate = () => {
            setCurrentTime(audio.currentTime || 0);
        };
        audio.onended = () => {
            setIsPlaying(false);
            setCurrentTime(0);
        };
        audio.onerror = () => {
            setIsPlaying(false);
            setIsLoading(false);
            setError("Không thể phát tệp âm thanh.");
        };
    }, []);

    const loadAndPlay = useCallback(
        async (voiceId) => {
            if (!articleKey || !text || disabled) return;

            const targetKey = `${articleKey}::${voiceId}`;

            if (!audioRef.current) {
                audioRef.current = new Audio();
                attachAudioListeners(audioRef.current);
            }

            const audio = audioRef.current;

            // Đã nạp đúng audio hiện tại -> phát tiếp
            if (loadedKeyRef.current === targetKey && audio.src) {
                setError(null);
                await audio.play();
                setIsPlaying(true);
                return;
            }

            // Nếu đã có trong cache -> phát ngay không gọi API
            const cachedUrl = getCachedSpeechUrl(articleKey, voiceId);
            if (cachedUrl) {
                setError(null);
                audio.src = cachedUrl;
                loadedKeyRef.current = targetKey;
                await audio.play();
                setIsPlaying(true);
                return;
            }

            // Chỉ gọi API khi người dùng nhấn Play
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            const controller = new AbortController();
            abortControllerRef.current = controller;

            setIsLoading(true);
            setError(null);

            try {
                const { audioUrl } = await synthesizeArticleSpeech({
                    articleKey,
                    text,
                    voiceId,
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                audio.src = audioUrl;
                loadedKeyRef.current = targetKey;
                await audio.play();
                setIsPlaying(true);
            } catch (err) {
                if (err.name === "AbortError") return;
                setIsPlaying(false);
                setError(err.message || "Không thể tạo giọng đọc.");
            } finally {
                if (abortControllerRef.current === controller) {
                    abortControllerRef.current = null;
                }
                setIsLoading(false);
            }
        },
        [articleKey, attachAudioListeners, disabled, text]
    );

    const togglePlay = useCallback(async () => {
        if (isLoading || disabled) return;

        if (isPlaying && audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
            return;
        }

        await loadAndPlay(selectedVoice);
    }, [disabled, isLoading, isPlaying, loadAndPlay, selectedVoice]);

    const seek = useCallback(
        (nextTime) => {
            if (!audioRef.current || !duration) return;
            const clamped = Math.min(Math.max(0, nextTime), duration);
            audioRef.current.currentTime = clamped;
            setCurrentTime(clamped);
        },
        [duration]
    );

    const changeVoice = useCallback(
        async (nextVoiceId) => {
            if (nextVoiceId === selectedVoice) return;
            const wasPlaying = isPlaying;

            stopCurrentAudio();
            setError(null);
            setSelectedVoice(nextVoiceId);

            // Chỉ tự động phát giọng mới nếu đang phát; nếu đang dừng thì chưa tốn quota
            if (wasPlaying) {
                await loadAndPlay(nextVoiceId);
            }
        },
        [isPlaying, loadAndPlay, selectedVoice, stopCurrentAudio]
    );

    const remainingSeconds = Math.max(0, Math.ceil(duration - currentTime));

    return {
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
    };
}

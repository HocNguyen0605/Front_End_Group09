import { useCallback, useEffect, useRef, useState } from "react";
import {
    DEFAULT_TTS_VOICE_ID,
    getCachedSpeechUrl,
    synthesizeArticleSpeech,
} from "../services/ttsService";

interface UseArticleAudioOptions {
    articleKey: string;
    text: string;
    disabled?: boolean;
}

interface UseArticleAudioResult {
    selectedVoice: string;
    isPlaying: boolean;
    isLoading: boolean;
    duration: number;
    currentTime: number;
    remainingSeconds: number;
    error: string | null;
    togglePlay: () => Promise<void>;
    seek: (nextTime: number) => void;
    changeVoice: (nextVoiceId: string) => Promise<void>;
}

export function useArticleAudio({
    articleKey,
    text,
    disabled = false,
}: UseArticleAudioOptions): UseArticleAudioResult {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const abortControllerRef = useRef<AbortController | null>(null);
    const loadedKeyRef = useRef<string | null>(null);

    const [selectedVoice, setSelectedVoice] = useState<string>(
        DEFAULT_TTS_VOICE_ID
    );
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const stopCurrentAudio = useCallback(() => {
        abortControllerRef.current?.abort();
        abortControllerRef.current = null;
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

    useEffect(() => {
        setError(null);
        stopCurrentAudio();

        return () => {
            stopCurrentAudio();
        };
    }, [articleKey, stopCurrentAudio]);

    const attachAudioListeners = useCallback(
        (audio: HTMLAudioElement) => {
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
        },
        []
    );

    const loadAndPlay = useCallback(
        async (voiceId: string) => {
            if (!articleKey || !text || disabled) return;

            const targetKey = `${articleKey}::${voiceId}`;

            if (!audioRef.current) {
                audioRef.current = new Audio();
                attachAudioListeners(audioRef.current);
            }

            const audio = audioRef.current;

            if (loadedKeyRef.current === targetKey && audio.src) {
                setError(null);
                await audio.play();
                setIsPlaying(true);
                return;
            }

            const cachedUrl = getCachedSpeechUrl(articleKey, voiceId);
            if (cachedUrl) {
                setError(null);
                audio.src = cachedUrl;
                loadedKeyRef.current = targetKey;
                await audio.play();
                setIsPlaying(true);
                return;
            }

            abortControllerRef.current?.abort();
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
            } catch (caughtError: unknown) {
                if (
                    caughtError instanceof Error &&
                    caughtError.name === "AbortError"
                ) {
                    return;
                }
                setIsPlaying(false);
                setError(
                    caughtError instanceof Error
                        ? caughtError.message
                        : "Không thể tạo giọng đọc."
                );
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
        (nextTime: number) => {
            if (!audioRef.current || !duration) return;
            const clamped = Math.min(Math.max(0, nextTime), duration);
            audioRef.current.currentTime = clamped;
            setCurrentTime(clamped);
        },
        [duration]
    );

    const changeVoice = useCallback(
        async (nextVoiceId: string) => {
            if (nextVoiceId === selectedVoice) return;
            const wasPlaying = isPlaying;

            stopCurrentAudio();
            setError(null);
            setSelectedVoice(nextVoiceId);

            if (wasPlaying) {
                await loadAndPlay(nextVoiceId);
            }
        },
        [isPlaying, loadAndPlay, selectedVoice, stopCurrentAudio]
    );

    return {
        selectedVoice,
        isPlaying,
        isLoading,
        duration,
        currentTime,
        remainingSeconds: Math.max(0, Math.ceil(duration - currentTime)),
        error,
        togglePlay,
        seek,
        changeVoice,
    };
}

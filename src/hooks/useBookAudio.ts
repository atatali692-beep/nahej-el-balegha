import {useCallback, useEffect, useRef, useState} from 'react';
import type {BookSentence} from '../types/book.ts';

export type AudioTrackMode = 'classical' | 'commentary';

// Session cache for generated WAV blob URLs so replays are instant
const blobUrlCache = new Map<string, string>();

export function useBookAudio(sentences: BookSentence[], rate: number) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackMode, setTrackMode] = useState<AudioTrackMode>('classical');
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const queueIndexRef = useRef(0);
  const cancelledRef = useRef(false);
  const rateRef = useRef(rate);

  useEffect(() => {
    rateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsPlaying(false);
    setIsLoading(false);
    setActiveSentenceId(null);
    queueIndexRef.current = 0;
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      abortRef.current?.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [sentences]);

  const fetchAudioUrl = async (
    sentenceId: string,
    mode: AudioTrackMode,
    signal: AbortSignal,
  ): Promise<string> => {
    const key = `${sentenceId}:${mode}`;
    const existing = blobUrlCache.get(key);
    if (existing) return existing;

    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({sentenceId, mode}),
      signal,
    });

    if (!response.ok) {
      let msg = 'تعذّر توليد صوت القارئ.';
      try {
        const data = (await response.json()) as {error?: string};
        if (data.error) msg = data.error;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(msg);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    blobUrlCache.set(key, url);
    return url;
  };

  const playAt = useCallback(
    async (index: number, mode: AudioTrackMode) => {
      if (cancelledRef.current) return;
      const item = sentences[index];
      if (!item) {
        setIsPlaying(false);
        setIsLoading(false);
        setActiveSentenceId(null);
        queueIndexRef.current = 0;
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      setError(null);
      setIsLoading(true);
      setIsPlaying(false);
      setActiveSentenceId(item.id);
      queueIndexRef.current = index;

      try {
        const url = await fetchAudioUrl(item.id, mode, controller.signal);
        if (cancelledRef.current || controller.signal.aborted) return;

        const el = new Audio(url);
        el.playbackRate = rateRef.current;
        audioRef.current = el;

        el.onended = () => {
          if (!cancelledRef.current) {
            void playAt(index + 1, mode);
          }
        };

        el.onerror = () => {
          if (!cancelledRef.current) {
            setError('تعذّر تشغيل المقطع الصوتي.');
            setIsPlaying(false);
            setIsLoading(false);
            setActiveSentenceId(null);
          }
        };

        await el.play();
        if (!cancelledRef.current) {
          setIsLoading(false);
          setIsPlaying(true);
        }
      } catch (err) {
        if (controller.signal.aborted || cancelledRef.current) return;
        setIsLoading(false);
        setIsPlaying(false);
        setActiveSentenceId(null);
        setError(
          err instanceof Error
            ? err.message
            : 'تعذّر تحميل التلاوة الصوتية.',
        );
      }
    },
    [sentences],
  );

  const play = useCallback(
    (mode?: AudioTrackMode, startFromSentenceId?: string) => {
      if (!sentences.length) return;
      const selectedMode = mode ?? trackMode;
      setTrackMode(selectedMode);
      cancelledRef.current = false;

      let startIdx = 0;
      if (startFromSentenceId) {
        const found = sentences.findIndex((s) => s.id === startFromSentenceId);
        if (found >= 0) startIdx = found;
      }
      void playAt(startIdx, selectedMode);
    },
    [sentences, trackMode, playAt],
  );

  const toggleMode = useCallback(
    (nextMode: AudioTrackMode) => {
      setTrackMode(nextMode);
      if (isPlaying || isLoading) {
        cancelledRef.current = false;
        void playAt(queueIndexRef.current, nextMode);
      }
    },
    [isPlaying, isLoading, playAt],
  );

  const updateRateLive = useCallback((nextRate: number) => {
    rateRef.current = nextRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  }, []);

  return {
    isSupported: true,
    isPlaying,
    isLoading,
    error,
    trackMode,
    activeSentenceId,
    play,
    stop,
    toggleMode,
    updateRateLive,
  };
}

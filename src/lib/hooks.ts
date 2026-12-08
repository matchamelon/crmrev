import { useEffect, useRef, useState } from 'react';

export function useDeckKeyboard(opts: {
  onNext: () => void;
  onPrev: () => void;
  onFlip?: () => void;
  enabled?: boolean;
}) {
  const { onNext, onPrev, onFlip, enabled = true } = opts;
  useEffect(() => {
    if (!enabled) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        onPrev();
      } else if ((e.key === ' ' || e.code === 'Space') && onFlip) {
        e.preventDefault();
        onFlip();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onNext, onPrev, onFlip, enabled]);
}

export function useClampedIndex(length: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (index > Math.max(0, length - 1)) setIndex(Math.max(0, length - 1));
  }, [length, index]);
  const next = () => setIndex((i) => Math.min(length - 1, i + 1));
  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const jump = (i: number) => setIndex(Math.max(0, Math.min(length - 1, i)));
  return { index, setIndex: jump, next, prev };
}

export function useOnClickOutside<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  handler: () => void,
) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      const el = ref.current;
      if (!el || el.contains(event.target as Node)) return;
      handler();
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

/** Tracks whether the pointer is within N px of the left edge. */
export function useEdgeHover(threshold = 14, disabled = false) {
  const [near, setNear] = useState(false);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (disabled) {
      setNear(false);
      return;
    }
    const onMove = (e: MouseEvent) => {
      if (raf.current) return;
      raf.current = requestAnimationFrame(() => {
        raf.current = null;
        setNear(e.clientX <= threshold);
      });
    };
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [threshold, disabled]);

  return near;
}

const MEDIA = '(max-width: 860px)';
export function useIsMobile() {
  const [is, setIs] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(MEDIA).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(MEDIA);
    const handler = (e: MediaQueryListEvent) => setIs(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return is;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

import { useId, useState, type ReactNode } from 'react';
import { ChevronRight, Star, Bookmark as BookmarkIcon, TriangleAlert } from 'lucide-react';
import type { DifficultyTag } from '../types';
import { useBookmarks, useDifficulty } from '../lib/storage';

export function Collapse({
  title,
  subtitle,
  defaultOpen = false,
  children,
  right,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
  right?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="collapse">
      <button
        className={`collapse-head ${open ? 'open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={id}
      >
        <ChevronRight size={15} className="chev" />
        <span style={{ flex: 1, minWidth: 0 }}>
          {title}
          {subtitle ? (
            <span className="muted" style={{ display: 'block', fontSize: 11.5, fontWeight: 400 }}>
              {subtitle}
            </span>
          ) : null}
        </span>
        {right}
      </button>
      {open ? (
        <div className="collapse-body" id={id}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function DeckShell({
  count,
  index,
  onPrev,
  onNext,
  onFlip,
  flipLabel,
  children,
  extraControls,
  hint,
}: {
  count: number;
  index: number;
  onPrev: () => void;
  onNext: () => void;
  onFlip?: () => void;
  flipLabel?: string;
  children: ReactNode;
  extraControls?: ReactNode;
  hint?: string;
}) {
  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          Current item: {count === 0 ? 0 : index + 1} of {count}
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          {extraControls}
          {hint ? (
            <span className="muted" style={{ fontSize: 11.5 }}>
              {hint}
            </span>
          ) : null}
        </div>
      </div>
      {children}
      <div className="deck-nav">
        <button className="btn" onClick={onPrev} disabled={index <= 0}>
          ← Previous
        </button>
        {onFlip ? (
          <button className="btn primary" onClick={onFlip}>
            {flipLabel ?? 'Flip / Reveal'}
          </button>
        ) : null}
        <div className="spacer" />
        <button className="btn" onClick={onNext} disabled={index >= count - 1}>
          Next →
        </button>
      </div>
      <button className="next-zone" onClick={onNext} disabled={index >= count - 1}>
        Click here for the next card &nbsp;·&nbsp; <span className="kbd">→</span>
      </button>
    </div>
  );
}

export function DifficultyBar({ value }: { value: number }) {
  return (
    <span className="difficulty-bar" title={`Difficulty ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= value ? 'on' : ''} />
      ))}
    </span>
  );
}

export const DIFFICULTY_TAGS: DifficultyTag[] = [
  'Need to memorize',
  'Frequently confused',
  'Need to understand',
  'Need more practice',
  'Already mastered',
];

export function BookmarkButton({ entry }: { entry: { key: string; kind: any; crimeId?: string; article?: string; crimeName?: string; label: string; detail?: string } }) {
  const { isBookmarked, toggle } = useBookmarks();
  const on = isBookmarked(entry.key);
  return (
    <button
      className={`icon-btn ${on ? 'on' : ''}`}
      title={on ? 'Remove bookmark' : 'Bookmark this'}
      aria-pressed={on}
      onClick={() => toggle(entry)}
    >
      <BookmarkIcon size={15} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export function TagPicker({ entry }: { entry: { key: string; label: string; crimeId?: string } }) {
  const { setTag, tagFor } = useDifficulty();
  const current = tagFor(entry.key);
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      {DIFFICULTY_TAGS.map((t) => (
        <button
          key={t}
          className={`chip ${current === t ? 'active' : ''}`}
          style={{ fontSize: 11, padding: '3px 9px' }}
          onClick={() => setTag(entry, current === t ? null : t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

export function StarButton({ on, onClick, title }: { on: boolean; onClick: () => void; title: string }) {
  return (
    <button className={`icon-btn ${on ? 'on' : ''}`} onClick={onClick} title={title} aria-pressed={on}>
      <Star size={15} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export function Warning({ children }: { children: ReactNode }) {
  return (
    <div className="warn">
      <TriangleAlert size={17} style={{ flexShrink: 0, marginTop: 1 }} />
      <div>{children}</div>
    </div>
  );
}

export function Legend() {
  return (
    <div className="legend">
      <span>
        <i style={{ background: 'var(--blue)' }} />
        Crime
      </span>
      <span>
        <i style={{ background: 'var(--purple)' }} />
        Punishable act / mode
      </span>
      <span>
        <i style={{ background: 'var(--green)' }} />
        Required element
      </span>
      <span>
        <i style={{ background: 'var(--orange)' }} />
        Qualifying / aggravating / penalty modifier
      </span>
      <span>
        <i style={{ background: 'var(--red)' }} />
        Missing element / exception / fact-shift
      </span>
    </div>
  );
}

export function Stat({ k, v, s }: { k: string; v: ReactNode; s?: ReactNode }) {
  return (
    <div className="stat">
      <div className="k">{k}</div>
      <div className="v">{v}</div>
      {s ? <div className="s">{s}</div> : null}
    </div>
  );
}

export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="progressbar">
      <i style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}

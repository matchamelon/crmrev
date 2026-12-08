import { useEffect, useMemo, useState } from 'react';
import { Shuffle, RotateCcw, Filter, BookmarkPlus, Check } from 'lucide-react';
import { flashcards, flashcardModes, crimes } from '../lib/data';
import { DeckShell, TagPicker } from '../components/ui';
import { useDeckKeyboard, shuffle, useClampedIndex } from '../lib/hooks';
import { useSrs } from '../lib/storage';
import QuickJump from '../components/QuickJump';

const GRADES: { q: 0 | 1 | 2 | 3; label: string; color: string; hint: string }[] = [
  { q: 0, label: 'Again', color: 'var(--red)', hint: 'I could not recall it' },
  { q: 1, label: 'Hard', color: 'var(--orange)', hint: 'Recalled with difficulty' },
  { q: 2, label: 'Good', color: 'var(--blue)', hint: 'Recalled correctly' },
  { q: 3, label: 'Easy', color: 'var(--green)', hint: 'Know it confidently' },
];

export default function Flashcards({ initialCrimeId }: { initialCrimeId?: string }) {
  const [mode, setMode] = useState<string>('crime-elements');
  const [crimeFilter, setCrimeFilter] = useState<string>(initialCrimeId ?? 'all');
  const [titleFilter, setTitleFilter] = useState<string>('all');
  const [priorityOnly, setPriorityOnly] = useState(false);
  const [hardOnly, setHardOnly] = useState(false);
  const [shuffled, setShuffled] = useState<string[] | null>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (initialCrimeId) setCrimeFilter(initialCrimeId);
  }, [initialCrimeId]);

  const { srs, grade, markMastered } = useSrs();

  const pool = useMemo(() => {
    let list = flashcards;
    if (mode !== 'mixed') list = list.filter((c) => c.mode === mode);
    if (crimeFilter !== 'all') list = list.filter((c) => c.crimeId === crimeFilter);
    if (titleFilter !== 'all') list = list.filter((c) => c.titleName === titleFilter);
    if (priorityOnly) list = list.filter((c) => /Emphasized|Tested|Tier/i.test(c.professorPriority));
    if (hardOnly) list = list.filter((c) => c.difficulty >= 4);
    if (shuffled) {
      const order = new Map(shuffled.map((id, i) => [id, i]));
      list = [...list].sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9));
    }
    return list;
  }, [mode, crimeFilter, titleFilter, priorityOnly, hardOnly, shuffled]);

  const { index, setIndex, next, prev } = useClampedIndex(pool.length);
  const card = pool[index];

  useEffect(() => setFlipped(false), [index, mode, card?.id]);

  useDeckKeyboard({
    onNext: () => {
      setFlipped(false);
      next();
    },
    onPrev: () => {
      setFlipped(false);
      prev();
    },
    onFlip: () => setFlipped((f) => !f),
  });

  const titles = useMemo(() => Array.from(new Set(flashcards.map((c) => c.titleName))).sort(), []);
  const crimeOptions = useMemo(
    () => crimes.filter((c) => flashcards.some((f) => f.crimeId === c.id)).slice(0, 400),
    [],
  );
  const dueCount = pool.filter((c) => !srs[c.id] || srs[c.id].due <= Date.now()).length;

  return (
    <div>
      <div className="card" style={{ padding: 12, marginBottom: 14 }}>
        <div className="filter-rail" style={{ marginBottom: 10 }} data-rail>
          <span className="rail-label">
            <Filter size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
            Mode
          </span>
          <div className="rail-items">
            {flashcardModes.map((m) => (
              <button key={m.id} className={`chip ${mode === m.id ? 'active' : ''}`} onClick={() => setMode(m.id)} title={m.description}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid c4" style={{ gap: 9 }}>
          <div className="field">
            <label>Crime</label>
            <select className="select" value={crimeFilter} onChange={(e) => setCrimeFilter(e.target.value)}>
              <option value="all">All crimes</option>
              {crimeOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.article} — {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Title</label>
            <select className="select" value={titleFilter} onChange={(e) => setTitleFilter(e.target.value)}>
              <option value="all">All titles</option>
              {titles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Emphasis</label>
            <button className={`chip ${priorityOnly ? 'active' : ''}`} onClick={() => setPriorityOnly((v) => !v)}>
              Professor-priority only
            </button>
          </div>
          <div className="field">
            <label>Difficulty</label>
            <button className={`chip ${hardOnly ? 'active' : ''}`} onClick={() => setHardOnly((v) => !v)}>
              Hard cards only (4–5)
            </button>
          </div>
        </div>
        <div className="row wrap" style={{ gap: 7, marginTop: 10 }}>
          <button
            className="btn sm"
            onClick={() => {
              setShuffled(shuffle(pool.map((c) => c.id)));
              setIndex(0);
            }}
          >
            <Shuffle size={13} /> Shuffle deck
          </button>
          <button className="btn sm" onClick={() => { setShuffled(null); setIndex(0); }}>
            <RotateCcw size={13} /> Restart deck
          </button>
          <span className="muted" style={{ fontSize: 11.8 }}>
            {pool.length} cards selected · {dueCount} due for review
          </span>
        </div>
      </div>

      <DeckShell
        count={pool.length}
        index={index}
        onPrev={() => { setFlipped(false); prev(); }}
        onNext={() => { setFlipped(false); next(); }}
        onFlip={() => setFlipped((f) => !f)}
        flipLabel={flipped ? 'Show front' : 'Flip card'}
        hint="Space to flip · ← → to navigate"
        extraControls={
          <QuickJump
            items={pool}
            index={index}
            onSelect={(i) => {
              setIndex(i);
              setFlipped(false);
            }}
            label={(c, i) => `${i + 1}. ${c.crimeName} (${c.article})`}
          />
        }
      >
        {card ? (
          <div
            className={`flashcard ${flipped ? 'flipped' : ''}`}
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            aria-label="Flashcard — click or press space to flip"
            onKeyDown={(e) => {
              if (e.key === 'Enter') setFlipped((f) => !f);
            }}
          >
            <div className="flashcard-inner">
              <div className="flash-face">
                <div className="row" style={{ gap: 6, marginBottom: 12 }}>
                  <span className="pill purple">{flashcardModes.find((m) => m.id === card.mode)?.label}</span>
                  <span className="pill blue">{card.article}</span>
                  <span className="pill">{card.titleName}</span>
                  <span style={{ marginLeft: 'auto' }} className="muted">
                    <span className="kbd">Space</span> to flip
                  </span>
                </div>
                <div className="front-prompt" style={{ flex: 1 }}>
                  {card.front}
                </div>
                <div className="muted" style={{ fontSize: 11.5, marginTop: 14 }}>
                  Answer the question out loud before flipping. Viewing a card never marks it mastered.
                </div>
              </div>
              <div className="flash-face back">
                <div className="row" style={{ gap: 6, marginBottom: 10 }}>
                  <span className="pill green">Answer</span>
                  <span className="pill blue">{card.crimeName}</span>
                </div>
                <ol className="element-list" style={{ flex: 1 }}>
                  {card.back.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ol>
                <div className="divider" style={{ margin: '10px 0' }} />
                <div style={{ fontSize: 12.4, lineHeight: 1.6 }}>
                  <div style={{ marginBottom: 4 }}>
                    <strong>Legal basis:</strong> {card.legalBasis}
                  </div>
                  {card.explanation ? (
                    <div style={{ marginBottom: 4, color: 'var(--text-soft)' }}>
                      <strong>Explanation:</strong> {card.explanation}
                    </div>
                  ) : null}
                  {card.distinguishing ? (
                    <div style={{ marginBottom: 4, color: 'var(--purple)' }}>
                      <strong>Distinguishing element:</strong> {card.distinguishing}
                    </div>
                  ) : null}
                  {card.memoryAid ? (
                    <div style={{ color: 'var(--blue)' }}>
                      <strong>Memory aid:</strong> {card.memoryAid}
                    </div>
                  ) : null}
                </div>
                {srs[card.id] ? (
                  <div className="muted" style={{ fontSize: 11, marginTop: 8 }}>
                    Last graded: {['Again', 'Hard', 'Good', 'Easy'][srs[card.id].lastGrade ?? 0]} · interval{' '}
                    {srs[card.id].interval}d · ease {srs[card.id].ease.toFixed(2)}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="deck-card empty">No flashcards match these filters.</div>
        )}
      </DeckShell>

      {card ? (
        <div className="card" style={{ padding: 12, marginTop: 14, maxWidth: 940, marginInline: 'auto' }}>
          <div className="spread" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div className="row wrap" style={{ gap: 6 }}>
              {GRADES.map((g) => (
                <button
                  key={g.q}
                  className="btn sm"
                  title={g.hint}
                  style={{ borderColor: g.color, color: g.color }}
                  onClick={() => {
                    grade(card.id, g.q);
                    setFlipped(false);
                    next();
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button
                className="btn sm"
                onClick={() => markMastered(card.id)}
                title="Mark as mastered (does not happen automatically)"
              >
                <Check size={13} /> Mark mastered
              </button>
              <TagPicker entry={{ key: `flashcard:${card.id}`, label: card.front.slice(0, 80), crimeId: card.crimeId }} />
            </div>
          </div>
          <div className="muted" style={{ fontSize: 11.3, marginTop: 8 }}>
            <BookmarkPlus size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
            Grading schedules the next review (SM-2). "Again" resets the card; "Easy" extends the interval. Marking as
            mastered is always your explicit choice.
          </div>
        </div>
      ) : null}
    </div>
  );
}

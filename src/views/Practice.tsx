import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Send, Lightbulb, Repeat } from 'lucide-react';
import { practiceQuestions } from '../lib/data';
import { DeckShell, BookmarkButton, TagPicker, ProgressBar } from '../components/ui';
import { useClampedIndex, useDeckKeyboard, shuffle } from '../lib/hooks';
import { useQuestionStats } from '../lib/storage';
import QuickJump from '../components/QuickJump';
import { stripPartPrefix } from '../lib/fmt';

const LEVELS = [1, 2, 3, 4, 5];
const MODULES = Array.from(new Set(practiceQuestions.map((q) => q.module)));

export default function Practice({ initialId }: { initialId?: string }) {
  const [level, setLevel] = useState<number | null>(null);
  const [module, setModule] = useState('all');
  const [order, setOrder] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showVariation, setShowVariation] = useState(false);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const { stats, record } = useQuestionStats();

  const pool = useMemo(() => {
    let list = practiceQuestions;
    if (initialId) list = list.filter((q) => q.relatedCrimeIds.includes(initialId));
    if (level !== null) list = list.filter((q) => q.level === level);
    if (module !== 'all') list = list.filter((q) => q.module === module);
    if (onlyWrong) list = list.filter((q) => stats[q.id] && stats[q.id].attempts > stats[q.id].correct);
    if (order) {
      const pos = new Map(order.map((id, i) => [id, i]));
      list = [...list].sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9));
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId, level, module, order, onlyWrong]);

  const { index, setIndex, next, prev } = useClampedIndex(pool.length);
  const q = pool[index];

  useEffect(() => {
    setSelected(null);
    setSubmitted(false);
    setShowVariation(false);
  }, [q?.id]);

  useDeckKeyboard({
    onNext: () => {
      setSelected(null);
      setSubmitted(false);
      setShowVariation(false);
      next();
    },
    onPrev: () => {
      setSelected(null);
      setSubmitted(false);
      setShowVariation(false);
      prev();
    },
  });

  const answeredCount = pool.filter((x) => stats[x.id]).length;
  const correctCount = pool.filter((x) => stats[x.id]?.lastCorrect).length;
  const accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div>
      <div className="card" style={{ padding: 12, marginBottom: 14 }}>
        <div className="filter-rail" style={{ marginBottom: 9 }}>
          <span className="rail-label">Level</span>
          <div className="rail-items">
            <button className={`chip ${level === null ? 'active' : ''}`} onClick={() => setLevel(null)}>
              All
            </button>
            {LEVELS.map((l) => (
              <button key={l} className={`chip ${level === l ? 'active' : ''}`} onClick={() => setLevel(l)}>
                Level {l}
              </button>
            ))}
            <button className={`chip ${onlyWrong ? 'active' : ''}`} onClick={() => setOnlyWrong((v) => !v)}>
              Missed only
            </button>
            <button className="chip" onClick={() => { setOrder(shuffle(practiceQuestions.map((x) => x.id))); setIndex(0); }}>
              Shuffle
            </button>
          </div>
        </div>
        <div className="muted" style={{ fontSize: 11.2, marginBottom: 8 }}>
          Level 1 recall · Level 2 elements · Level 3 distinctions · Level 4 tricky factual variations · Level 5
          integrated Bar-level questions
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <select className="select" style={{ flex: 1, minWidth: 220 }} value={module} onChange={(e) => setModule(e.target.value)}>
            <option value="all">All modules</option>
            {MODULES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: 10 }}>
          <div className="spread" style={{ fontSize: 11.5, marginBottom: 4 }}>
            <span className="muted">
              {answeredCount} of {pool.length} answered · {correctCount} correct on the last attempt
            </span>
            <span style={{ fontWeight: 600 }}>{accuracy}%</span>
          </div>
          <ProgressBar pct={pool.length ? (answeredCount / pool.length) * 100 : 0} />
        </div>
      </div>

      <DeckShell
        count={pool.length}
        index={index}
        onPrev={() => { setSelected(null); setSubmitted(false); setShowVariation(false); prev(); }}
        onNext={() => { setSelected(null); setSubmitted(false); setShowVariation(false); next(); }}
        hint={q ? `Level ${q.level} · ${q.topic}` : undefined}
        extraControls={
          <QuickJump
            items={pool}
            index={index}
            onSelect={setIndex}
            label={(x, i) => `${i + 1}. ${x.id} — ${x.topic}`}
          />
        }
      >
        {q ? (
          <div className="deck-card">
            <div className="row wrap" style={{ gap: 6, marginBottom: 10 }}>
              <span className="pill blue">{q.id}</span>
              <span className="pill orange">Level {q.level}</span>
              <span className="pill purple">{q.topic}</span>
              <span style={{ marginLeft: 'auto' }}>
                <BookmarkButton
                  entry={{
                    key: `question:${q.id}`,
                    kind: 'question',
                    label: `${q.id} — ${q.topic}`,
                    detail: q.module,
                  }}
                />
              </span>
            </div>

            <p style={{ fontSize: 14.6, lineHeight: 1.65, fontFamily: 'var(--serif)', margin: '0 0 16px' }}>
              {q.question}
            </p>

            <div>
              {q.choices.map((c, i) => {
                const isCorrect = i === q.correctIndex;
                const isSelected = i === selected;
                let cls = 'choice';
                if (!submitted) {
                  cls += isSelected ? ' selected' : '';
                } else {
                  if (isCorrect) cls += ' correct';
                  else if (isSelected) cls += ' wrong';
                  cls += ' locked';
                }
                return (
                  <button
                    key={i}
                    className={cls}
                    onClick={() => !submitted && setSelected(i)}
                    disabled={submitted}
                    aria-pressed={isSelected}
                  >
                    <span className="letter">{'ABCD'[i]}</span>
                    <span style={{ flex: 1 }}>{c.replace(/^[A-E]\.\s*/, '')}</span>
                    {submitted && isCorrect ? <CheckCircle2 size={16} style={{ color: 'var(--green)', flexShrink: 0 }} /> : null}
                    {submitted && isSelected && !isCorrect ? (
                      <XCircle size={16} style={{ color: 'var(--red)', flexShrink: 0 }} />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {!submitted ? (
              <div className="row" style={{ marginTop: 12 }}>
                <button
                  className="btn primary"
                  disabled={selected === null}
                  onClick={() => {
                    setSubmitted(true);
                    record(q.id, selected === q.correctIndex);
                  }}
                >
                  <Send size={14} /> Submit answer
                </button>
                <span className="muted" style={{ fontSize: 11.8 }}>
                  The answer and explanation appear only after you submit.
                </span>
              </div>
            ) : (
              <>
                <div
                  className="note"
                  style={{
                    marginTop: 12,
                    borderLeftColor: selected === q.correctIndex ? 'var(--green)' : 'var(--red)',
                    background: selected === q.correctIndex ? 'var(--green-soft)' : 'var(--red-soft)',
                    color: selected === q.correctIndex ? 'var(--green)' : 'var(--red)',
                    fontWeight: 600,
                  }}
                >
                  {selected === q.correctIndex
                    ? 'Correct.'
                    : `Incorrect — the correct answer is ${'ABCD'[q.correctIndex]}.`}
                </div>

                <div style={{ marginTop: 14 }}>
                  <ExplainPart h="1 · Answer" text={q.explanation.answer} />
                  <ExplainPart h="2 · Legal basis / the rule" text={q.explanation.legalBasis} />
                  <ExplainPart h="3 · Exact elements of the crime" text={q.explanation.elements} />
                  <ExplainPart h="4 · Application of the rule / elements to the facts" text={q.explanation.application} />
                  <ExplainPart h="5 · Short conclusion" text={q.explanation.conclusion} />
                  <ExplainPart h="6 · Memory aid" text={q.explanation.memoryAid} />
                </div>

                <div className="divider" />

                <div className="eyebrow">Why the other choices are wrong</div>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12.9, lineHeight: 1.65 }}>
                  {q.distractors.map((d, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>
                      <strong>{d.choice}</strong> — {d.why}
                    </li>
                  ))}
                </ul>

                <div className="divider" />

                <div className="card" style={{ padding: 13, background: 'var(--bg-sunken)' }}>
                  <div className="eyebrow" style={{ color: 'var(--orange)' }}>
                    <Repeat size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
                    Bonus: one-fact variation
                  </div>
                  <p style={{ fontSize: 12.9, lineHeight: 1.6, margin: '4px 0 8px' }}>{q.oneFactVariation.change}</p>
                  <p style={{ fontSize: 12.5, fontStyle: 'italic', color: 'var(--text-mute)', margin: '0 0 8px' }}>
                    If this one fact were different, would the crime change?
                  </p>
                  {showVariation ? (
                    <>
                      <div className="note green" style={{ fontSize: 12.6 }}>
                        <strong>{q.oneFactVariation.answer}</strong>
                      </div>
                      <p style={{ fontSize: 12.7, lineHeight: 1.6, margin: '8px 0 0', color: 'var(--text-soft)' }}>
                        {q.oneFactVariation.why}
                      </p>
                    </>
                  ) : (
                    <button className="btn sm" onClick={() => setShowVariation(true)}>
                      <Lightbulb size={13} /> Reveal the variation answer
                    </button>
                  )}
                </div>

                <div className="row wrap" style={{ gap: 6, marginTop: 12, fontSize: 11.5 }}>
                  <span className="pill blue">Provenance: {q.sourceProvenance}</span>
                  {q.tags.map((t) => (
                    <span key={t} className="pill">
                      {t}
                    </span>
                  ))}
                </div>

                <div style={{ marginTop: 12 }}>
                  <div className="eyebrow">Tag this question in your difficulty list</div>
                  <TagPicker entry={{ key: `question:${q.id}`, label: `${q.id} — ${q.topic}` }} />
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="deck-card empty">No questions match these filters.</div>
        )}
      </DeckShell>
    </div>
  );
}

function ExplainPart({ h, text }: { h: string; text: string }) {
  return (
    <div className="explain-part">
      <div className="h">{h}</div>
      <p>{stripPartPrefix(text)}</p>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Bookmark as BookmarkIcon, Tag, Trash2, ArrowRight } from 'lucide-react';
import { useBookmarks, useDifficulty } from '../lib/storage';
import { DIFFICULTY_TAGS } from '../components/ui';
import type { NavTarget } from '../App';
import type { DifficultyTag } from '../types';

export default function Bookmarks({ onNavigate }: { onNavigate: (t: NavTarget) => void }) {
  const { bookmarks, remove } = useBookmarks();
  const { entries, setTag } = useDifficulty();
  const [tab, setTab] = useState<'saved' | 'difficult'>('difficult');
  const [filter, setFilter] = useState<DifficultyTag | 'all'>('all');

  const grouped = useMemo(() => {
    const g: Record<string, typeof entries> = {};
    for (const e of entries) {
      g[e.tag] = g[e.tag] ?? [];
      g[e.tag].push(e);
    }
    return g;
  }, [entries]);

  const filtered = filter === 'all' ? entries : entries.filter((e) => e.tag === filter);

  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          <BookmarkIcon size={12} style={{ verticalAlign: -1, marginRight: 6 }} />
          Bookmarks & my difficult topics
        </div>
        <div className="row wrap" style={{ gap: 6 }}>
          <button className={`chip ${tab === 'difficult' ? 'active' : ''}`} onClick={() => setTab('difficult')}>
            My difficult topics ({entries.length})
          </button>
          <button className={`chip ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
            Bookmarks ({bookmarks.length})
          </button>
        </div>
      </div>

      {tab === 'difficult' ? (
        <div className="deck-card">
          <div className="eyebrow">Personal difficulty list</div>
          <h2 style={{ fontSize: 21, marginBottom: 10 }}>What you have flagged for yourself</h2>

          <div className="row wrap" style={{ gap: 6, marginBottom: 14 }}>
            <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
              All ({entries.length})
            </button>
            {DIFFICULTY_TAGS.map((t) => (
              <button
                key={t}
                className={`chip ${filter === t ? 'active' : ''}`}
                onClick={() => setFilter(t)}
              >
                {t} ({grouped[t]?.length ?? 0})
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="empty">
              Nothing here yet. Open any crime, element, diagram, flashcard, or question and use the difficulty chips at
              the bottom of the card.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 7 }}>
              {filtered.map((e) => (
                <div
                  key={e.key}
                  className="card"
                  style={{ padding: '10px 13px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <span
                    className="pill"
                    style={
                      e.tag === 'Already mastered'
                        ? { background: 'var(--green-soft)', color: 'var(--green)', borderColor: 'var(--green)' }
                        : e.tag === 'Frequently confused'
                          ? { background: 'var(--red-soft)', color: 'var(--red)', borderColor: 'var(--red)' }
                          : { background: 'var(--orange-soft)', color: 'var(--orange)', borderColor: 'var(--orange)' }
                    }
                  >
                    <Tag size={10} /> {e.tag}
                  </span>
                  <span style={{ flex: 1, minWidth: 160, fontSize: 13 }}>{e.label}</span>
                  {e.crimeId ? (
                    <button
                      className="btn sm ghost"
                      onClick={() => onNavigate({ section: 'library', crimeId: e.crimeId })}
                    >
                      Open <ArrowRight size={12} />
                    </button>
                  ) : null}
                  <button className="icon-btn" title="Remove tag" onClick={() => setTag({ ...e }, null)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="deck-card">
          <div className="eyebrow">Saved items</div>
          <h2 style={{ fontSize: 21, marginBottom: 10 }}>Your bookmarks</h2>
          {bookmarks.length === 0 ? (
            <div className="empty">No bookmarks yet. Use the bookmark icon on any crime, diagram, question, or distinction.</div>
          ) : (
            <div style={{ display: 'grid', gap: 7 }}>
              {bookmarks.map((b) => (
                <div
                  key={b.key}
                  className="card"
                  style={{ padding: '10px 13px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <span className="pill purple">{b.kind}</span>
                  <span style={{ flex: 1, minWidth: 160 }}>
                    <span style={{ fontSize: 13, display: 'block' }}>{b.label}</span>
                    {b.detail ? (
                      <span className="muted" style={{ fontSize: 11.3 }}>
                        {b.detail}
                      </span>
                    ) : null}
                  </span>
                  {b.crimeId ? (
                    <button className="btn sm ghost" onClick={() => onNavigate({ section: 'library', crimeId: b.crimeId })}>
                      Open <ArrowRight size={12} />
                    </button>
                  ) : null}
                  <button className="icon-btn" title="Remove bookmark" onClick={() => remove(b.key)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { crimes, searchCrimes, crimeById } from '../lib/data';
import { CrimeCard, CrimeMiniHeader } from '../components/CrimeCard';
import { DeckShell, DifficultyBar } from '../components/ui';
import { useClampedIndex, useDeckKeyboard } from '../lib/hooks';
import { useStudied } from '../lib/storage';
import QuickJump from '../components/QuickJump';

type SortKey = 'article' | 'name' | 'professor' | 'bar' | 'difficulty';

const LAW_TYPES = Array.from(new Set(crimes.map((c) => c.lawType)));
const TITLES = Array.from(new Set(crimes.map((c) => `${c.titleCode}||${c.titleName}`)));

export default function CrimeLibrary({
  initialCrimeId,
  initialIndex,
}: {
  initialCrimeId?: string;
  initialIndex?: number;
}) {
  const [q, setQ] = useState('');
  const [lawType, setLawType] = useState('all');
  const [titleCode, setTitleCode] = useState('all');
  const [professorOnly, setProfessorOnly] = useState(false);
  const [barTested, setBarTested] = useState(false);
  const [sort, setSort] = useState<SortKey>('article');
  const [showFilters, setShowFilters] = useState(false);
  const [browse, setBrowse] = useState(false);
  const { markStudied } = useStudied();

  const results = useMemo(() => {
    const list = searchCrimes(q, { lawType, titleCode, professorOnly, barTested });
    const sorted = [...list];
    switch (sort) {
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'professor':
        sorted.sort((a, b) => b.vallenteExamCount - a.vallenteExamCount || a.articleSort - b.articleSort);
        break;
      case 'bar':
        sorted.sort((a, b) => b.barQuamtoCount - a.barQuamtoCount || a.articleSort - b.articleSort);
        break;
      case 'difficulty':
        sorted.sort((a, b) => b.difficulty - a.difficulty || a.articleSort - b.articleSort);
        break;
      default:
        sorted.sort((a, b) => a.articleSort - b.articleSort);
    }
    return sorted;
  }, [q, lawType, titleCode, professorOnly, barTested, sort]);

  const { index, setIndex, next, prev } = useClampedIndex(results.length);

  useEffect(() => {
    if (initialCrimeId) {
      const i = results.findIndex((c) => c.id === initialCrimeId);
      if (i >= 0) setIndex(i);
      else {
        const c = crimeById.get(initialCrimeId);
        if (c) {
          setQ('');
          setLawType('all');
          setTitleCode('all');
          setProfessorOnly(false);
          setBarTested(false);
        }
      }
    } else if (typeof initialIndex === 'number') {
      setIndex(initialIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCrimeId, initialIndex]);

  const current = results[index];
  useEffect(() => {
    if (current) markStudied(current.id);
  }, [current, markStudied]);

  useDeckKeyboard({ onNext: next, onPrev: prev });

  const activeFilters =
    (lawType !== 'all' ? 1 : 0) +
    (titleCode !== 'all' ? 1 : 0) +
    (professorOnly ? 1 : 0) +
    (barTested ? 1 : 0);

  if (browse) {
    return (
      <div>
        <div className="spread" style={{ marginBottom: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <button className="btn sm" onClick={() => setBrowse(false)}>
              ← Back to deck
            </button>
            <span className="muted" style={{ fontSize: 12.5 }}>
              {results.length} crimes in this filtered set
            </span>
          </div>
        </div>
        <div className="card" style={{ padding: 6 }}>
          <ul className="list-reset mini-list" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
            {results.map((c, i) => (
              <li key={c.id}>
                <button
                  className={i === index ? 'active' : ''}
                  onClick={() => {
                    setIndex(i);
                    setBrowse(false);
                  }}
                >
                  <div className="row" style={{ gap: 8 }}>
                    <span className="pill blue" style={{ fontSize: 9.5, minWidth: 56, justifyContent: 'center' }}>
                      {c.article}
                    </span>
                    <span style={{ flex: 1, color: 'var(--text)' }}>{c.name}</span>
                    {c.vallenteExamCount > 0 ? (
                      <span className="pill orange" style={{ fontSize: 9 }}>
                        ×{c.vallenteExamCount}
                      </span>
                    ) : null}
                    <DifficultyBar value={c.difficulty} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{ padding: 12, marginBottom: 14 }}>
        <div className="row wrap" style={{ gap: 9 }}>
          <div className="searchbar" style={{ flex: 1, minWidth: 220 }}>
            <Search size={15} style={{ color: 'var(--text-mute)' }} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, alias, article number, element, punishable act, or legal term…"
              aria-label="Search crimes"
            />
            {q ? (
              <button className="icon-btn" style={{ width: 24, height: 24 }} onClick={() => setQ('')} title="Clear">
                <X size={12} />
              </button>
            ) : null}
          </div>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort by">
            <option value="article">Sort: Article order</option>
            <option value="name">Sort: Crime name (A–Z)</option>
            <option value="professor">Sort: Professor exam frequency</option>
            <option value="bar">Sort: Bar frequency</option>
            <option value="difficulty">Sort: Difficulty (high → low)</option>
          </select>
          <button className={`btn ${showFilters ? 'primary' : ''}`} onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal size={14} /> Filters{activeFilters ? ` (${activeFilters})` : ''}
          </button>
          <button className="btn" onClick={() => setBrowse(true)}>
            Browse list
          </button>
        </div>

        {showFilters ? (
          <div className="grid c3" style={{ marginTop: 11 }}>
            <div className="field">
              <label>Law</label>
              <select className="select" value={lawType} onChange={(e) => setLawType(e.target.value)}>
                <option value="all">All laws</option>
                {LAW_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Title / Chapter</label>
              <select className="select" value={titleCode} onChange={(e) => setTitleCode(e.target.value)}>
                <option value="all">All titles</option>
                {TITLES.map((t) => {
                  const [code, name] = t.split('||');
                  return (
                    <option key={t} value={code}>
                      {code} — {name}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="field">
              <label>Emphasis filters</label>
              <div className="row wrap" style={{ gap: 6 }}>
                <button
                  className={`chip ${professorOnly ? 'active' : ''}`}
                  onClick={() => setProfessorOnly((v) => !v)}
                >
                  Vallente-tested only
                </button>
                <button className={`chip ${barTested ? 'active' : ''}`} onClick={() => setBarTested((v) => !v)}>
                  Bar-tested only
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <DeckShell
        count={results.length}
        index={index}
        onPrev={prev}
        onNext={next}
        hint="← → arrow keys"
        extraControls={
          <QuickJump
            items={results}
            index={index}
            onSelect={setIndex}
            label={(c, i) => `${i + 1}. ${c.article} — ${c.name}`}
          />
        }
      >
        {current ? <CrimeCard crime={current} /> : <div className="empty">No crime matches your filters.</div>}
      </DeckShell>

      {results.length > 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
          <CrimeMiniHeader crime={results[Math.min(results.length - 1, index + 1)] ?? results[0]} />
        </div>
      ) : null}
    </div>
  );
}

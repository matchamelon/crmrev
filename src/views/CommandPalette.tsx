import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, CornerDownLeft } from 'lucide-react';
import { crimes, searchCrimes } from '../lib/data';
import type { NavTarget } from '../App';

export default function CommandPalette({
  onClose,
  onNavigate,
}: {
  onClose: () => void;
  onNavigate: (t: NavTarget) => void;
}) {
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    if (!q.trim()) {
      return crimes
        .filter((c) => c.vallenteExamCount > 0)
        .sort((a, b) => b.vallenteExamCount - a.vallenteExamCount)
        .slice(0, 40);
    }
    return searchCrimes(q, {}).slice(0, 60);
  }, [q]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 10, 12, 0.45)',
        backdropFilter: 'blur(3px)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '10vh',
      }}
      onClick={onClose}
      role="presentation"
    >
      <div
        className="card"
        style={{ width: 'min(680px, 92vw)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="searchbar" style={{ borderRadius: 0, border: 0, borderBottom: '1px solid var(--border)' }}>
          <Search size={16} style={{ color: 'var(--text-mute)' }} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a crime, article number, element, or punishable act…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) {
                onNavigate({ section: 'library', crimeId: results[0].id });
              }
            }}
          />
          <span className="kbd">Esc</span>
        </div>
        <div style={{ maxHeight: '56vh', overflowY: 'auto', padding: 8 }}>
          {results.length === 0 ? (
            <div className="empty">No crime matches that search.</div>
          ) : (
            <ul className="list-reset mini-list">
              {results.map((c) => (
                <li key={c.id}>
                  <button onClick={() => onNavigate({ section: 'library', crimeId: c.id })}>
                    <div className="row" style={{ gap: 8 }}>
                      <span
                        className="pill blue"
                        style={{ fontSize: 10, padding: '1px 7px', minWidth: 58, justifyContent: 'center' }}
                      >
                        {c.article}
                      </span>
                      <span style={{ flex: 1, color: 'var(--text)', fontWeight: 550 }}>{c.name}</span>
                      {c.vallenteExamCount > 0 ? (
                        <span className="pill orange" style={{ fontSize: 9.5 }}>
                          Exam ×{c.vallenteExamCount}
                        </span>
                      ) : null}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div
          className="row"
          style={{
            padding: '8px 14px',
            borderTop: '1px solid var(--border)',
            fontSize: 11.5,
            color: 'var(--text-mute)',
          }}
        >
          <CornerDownLeft size={13} />
          <span>Enter to open the first result</span>
          <span style={{ marginLeft: 'auto' }}>
            {results.length} result{results.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>
    </div>
  );
}

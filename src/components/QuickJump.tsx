import { useMemo, useState } from 'react';
import { Search, ListFilter } from 'lucide-react';

/**
 * A compact quick-jump selector: a button that opens a searchable list.
 * Used as the deck's "jump to item X of Y" control so that very large decks
 * never render a native <select> with thousands of options.
 */
export default function QuickJump<T>({
  items,
  index,
  onSelect,
  label,
  placeholder = 'Jump to…',
}: {
  items: T[];
  index: number;
  onSelect: (i: number) => void;
  label: (item: T, i: number) => string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const withIndex = items.map((item, i) => ({ item, i }));
    if (!query) return withIndex.slice(0, 400);
    return withIndex.filter(({ item }) => label(item, 0).toLowerCase().includes(query)).slice(0, 400);
  }, [items, q, label]);

  return (
    <div style={{ position: 'relative' }}>
      <button className="picker" style={{ maxWidth: 340 }} onClick={() => setOpen((o) => !o)}>
        <ListFilter size={12} style={{ verticalAlign: -1, marginRight: 6, opacity: 0.7 }} />
        {items[index] ? label(items[index], index) : placeholder}
      </button>
      {open ? (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 89 }}
            onClick={() => setOpen(false)}
            role="presentation"
          />
          <div
            className="card"
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 5px)',
              width: 'min(430px, 88vw)',
              zIndex: 90,
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
            }}
          >
            <div className="searchbar" style={{ borderRadius: 0, border: 0, borderBottom: '1px solid var(--border)' }}>
              <Search size={14} style={{ color: 'var(--text-mute)' }} />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Type to filter…"
              />
            </div>
            <div style={{ maxHeight: 300, overflowY: 'auto', padding: 6 }}>
              {filtered.length === 0 ? (
                <div className="empty" style={{ padding: 18 }}>
                  Nothing matches.
                </div>
              ) : (
                filtered.map(({ item, i }) => (
                  <button
                    key={i}
                    className="mini-list"
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '7px 10px',
                      border: 0,
                      borderRadius: 7,
                      background: i === index ? 'var(--accent-soft)' : 'transparent',
                      color: i === index ? 'var(--accent)' : 'var(--text-soft)',
                      fontSize: 12.3,
                    }}
                    onClick={() => {
                      onSelect(i);
                      setOpen(false);
                      setQ('');
                    }}
                  >
                    {label(item, i)}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

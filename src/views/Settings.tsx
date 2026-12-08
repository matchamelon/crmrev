import { useState } from 'react';
import { Settings as SettingsIcon, Trash2, Download, Keyboard } from 'lucide-react';
import { counts } from '../lib/data';
import { usePersistentState } from '../lib/storage';

export default function SettingsView({
  theme,
  setTheme,
}: {
  theme: 'light' | 'dark';
  setTheme: (t: 'light' | 'dark') => void;
}) {
  const [fontScale, setFontScale] = usePersistentState<number>('fontScale', 100);
  const [cleared, setCleared] = useState(false);

  const clearAll = () => {
    if (!confirm('This clears your bookmarks, difficulty tags, question history, and flashcard scheduling. Continue?')) return;
    Object.keys(localStorage)
      .filter((k) => k.startsWith('crimlaw-mastery:v1:'))
      .forEach((k) => localStorage.removeItem(k));
    setCleared(true);
    setTimeout(() => location.reload(), 500);
  };

  const exportAll = () => {
    const dump: Record<string, unknown> = {};
    Object.keys(localStorage)
      .filter((k) => k.startsWith('crimlaw-mastery:v1:'))
      .forEach((k) => {
        try {
          dump[k.replace('crimlaw-mastery:v1:', '')] = JSON.parse(localStorage.getItem(k) ?? 'null');
        } catch {
          dump[k] = localStorage.getItem(k);
        }
      });
    const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crimlaw-mastery-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          <SettingsIcon size={12} style={{ verticalAlign: -1, marginRight: 6 }} />
          Settings & preferences
        </div>
      </div>

      <div className="deck-card">
        <div className="eyebrow">Appearance</div>
        <h2 style={{ fontSize: 20, marginBottom: 12 }}>Theme & readability</h2>

        <div className="row wrap" style={{ gap: 8, marginBottom: 16 }}>
          <button className={`chip ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
            ☀ Light mode
          </button>
          <button className={`chip ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
            ☾ Dark mode
          </button>
        </div>

        <div className="field" style={{ maxWidth: 380 }}>
          <label>Text size — {fontScale}%</label>
          <input
            type="range"
            min={90}
            max={125}
            step={5}
            value={fontScale}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFontScale(v);
              document.documentElement.style.fontSize = `${v === 100 ? '' : `${v}%`}`;
              document.body.style.fontSize = `${15 * (v / 100)}px`;
            }}
          />
        </div>

        <div className="divider" />

        <div className="eyebrow">
          <Keyboard size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Keyboard shortcuts
        </div>
        <div style={{ display: 'grid', gap: 6, fontSize: 12.8 }}>
          <Shortcut keys="← / →" desc="Previous / next card in any deck" />
          <Shortcut keys="Space" desc="Flip a flashcard or reveal a model answer" />
          <Shortcut keys="⌘K / Ctrl+K" desc="Open the quick-jump crime search" />
          <Shortcut keys="Esc" desc="Close the quick-jump palette" />
        </div>

        <div className="divider" />

        <div className="eyebrow">Your data</div>
        <p className="muted" style={{ fontSize: 12.4, lineHeight: 1.6, marginTop: 0 }}>
          All progress — bookmarks, difficulty tags, question history, and flashcard scheduling — is stored locally in
          your browser under the <span className="kbd">crimlaw-mastery:v1</span> namespace. Nothing leaves your device.
        </p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn" onClick={exportAll}>
            <Download size={14} /> Export progress (JSON)
          </button>
          <button className="btn danger" onClick={clearAll}>
            <Trash2 size={14} /> Clear all local data
          </button>
        </div>
        {cleared ? (
          <div className="note green" style={{ marginTop: 10 }}>
            Local data cleared. Reloading…
          </div>
        ) : null}

        <div className="divider" />

        <div className="eyebrow">Knowledge base statistics</div>
        <div className="grid c4" style={{ marginTop: 6 }}>
          {[
            ['Crimes', counts.crimes],
            ['Modes', counts.modes],
            ['Elements', counts.elements],
            ['Practice Qs', counts.practice],
            ['Vallente items', counts.vallente],
            ['Bar items', counts.quamto],
            ['Distinctions', counts.distinctions],
            ['Documents', 12],
          ].map(([k, v]) => (
            <div key={String(k)} className="stat">
              <div className="k">{k}</div>
              <div className="v">{v}</div>
            </div>
          ))}
        </div>

        <div className="note orange" style={{ marginTop: 14 }}>
          <strong>Accuracy notice.</strong> This app never invents provisions, elements, or case names. Where the uploaded
          materials are silent or internally inconsistent, the item is flagged as needing verification rather than
          presented as settled. All model answers labelled "Actual Previous Exam Question" or "Paraphrased from Past Exam
          Bluebook" come from the uploaded files; anything labelled "Newly generated (Professor-style)" is AI-drafted
          practice and is never presented as a past exam item.
        </div>
      </div>
    </div>
  );
}

function Shortcut({ keys, desc }: { keys: string; desc: string }) {
  return (
    <div className="row">
      <span className="kbd">{keys}</span>
      <span className="muted">{desc}</span>
    </div>
  );
}

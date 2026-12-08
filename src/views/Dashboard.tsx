import { useMemo } from 'react';
import {
  ArrowRight,
  Flame,
  GraduationCap,
  Library,
  ListChecks,
  Copy,
  AlertTriangle,
  Play,
} from 'lucide-react';
import { counts, crimes, flashcards, professorFocus } from '../lib/data';
import { Stat, ProgressBar } from '../components/ui';
import { useBookmarks, useDifficulty, useQuestionStats, useStudied, useSrs } from '../lib/storage';
import type { NavTarget } from '../App';

export default function Dashboard({ onNavigate }: { onNavigate: (t: NavTarget) => void }) {
  const { bookmarks } = useBookmarks();
  const { entries: diffEntries } = useDifficulty();
  const { stats } = useQuestionStats();
  const { studied } = useStudied();
  const { srs } = useSrs();

  const answered = Object.values(stats).reduce((s, v) => s + v.attempts, 0);
  const correct = Object.values(stats).reduce((s, v) => s + v.correct, 0);
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
  const dueCards = flashcards.filter((c) => !srs[c.id] || srs[c.id].due <= Date.now()).length;
  const attemptedQ = Object.keys(stats).length;

  const topCrimes = useMemo(
    () =>
      [...crimes]
        .sort((a, b) => b.vallenteExamCount * 3 + b.barQuamtoCount - (a.vallenteExamCount * 3 + a.barQuamtoCount))
        .slice(0, 6),
    [],
  );

  const weakest = useMemo(() => {
    const list = Object.entries(stats)
      .filter(([, v]) => v.attempts >= 1)
      .map(([id, v]) => ({ id, acc: v.correct / v.attempts, attempts: v.attempts }))
      .sort((a, b) => a.acc - b.acc)
      .slice(0, 5);
    return list;
  }, [stats]);

  const studiedPct = Math.round((studied.length / counts.crimes) * 100);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section>
        <div className="eyebrow">Criminal Law II · Dean Giovanni F. Vallente · Ateneo Law</div>
        <h2 className="section-title" style={{ fontSize: 27 }}>
          Criminal Law Mastery
        </h2>
        <p className="soft" style={{ margin: '4px 0 0', fontSize: 13.5, maxWidth: 720, lineHeight: 1.6 }}>
          Built from all 12 uploaded materials: the 2025 Ateneo Blue Notes, the KPB Crim II Vallente reviewer,
          the UST QuAMTO Bar Q&amp;A compilation, and nine Vallente midterms and finals from 2016 to 2025.
          Every element is traceable to its source, every conflict is flagged, and nothing is merged silently.
        </p>
      </section>

      <section className="grid c4">
        <Stat k="Crimes catalogued" v={counts.crimes} s={`${counts.rpc} RPC Book II · ${counts.spl} special laws`} />
        <Stat k="Punishable acts / modes" v={counts.modes} s="Separated, never merged" />
        <Stat k="Elements" v={counts.elements.toLocaleString()} s={`${counts.uniqueElements} unique formulations`} />
        <Stat k="Practice questions" v={counts.practice} s="6-part explanations + 1-fact variations" />
      </section>

      <section className="grid c4">
        <Stat k="Vallente exam items" v={counts.vallente} s="2016–2025, labeled by provenance" />
        <Stat k="Bar / QuAMTO items" v={counts.quamto} s="1987–2023 suggested answers" />
        <Stat k="Flashcards" v={flashcards.length} s={`${dueCards} awaiting review`} />
        <Stat k="Distinction drills" v={counts.distinctions} s="One-fact-difference training" />
      </section>

      <section className="grid c2">
        <div className="panel">
          <div className="eyebrow">Your activity</div>
          <div className="grid c2" style={{ marginTop: 8 }}>
            <Stat k="Questions answered" v={answered} s={`${correct} correct`} />
            <Stat k="Accuracy" v={`${accuracy}%`} s={answered ? 'across all levels' : 'no attempts yet'} />
            <Stat k="Bookmarks" v={bookmarks.length} s="crimes, elements, questions" />
            <Stat k="Difficulty tags" v={diffEntries.length} s="your personal list" />
          </div>
          <div style={{ marginTop: 14 }}>
            <div className="spread" style={{ fontSize: 12, marginBottom: 5 }}>
              <span className="muted">Coverage — crimes opened</span>
              <span style={{ fontWeight: 600 }}>
                {studied.length} / {counts.crimes} ({studiedPct}%)
              </span>
            </div>
            <ProgressBar pct={studiedPct} />
            <div className="spread" style={{ fontSize: 12, marginTop: 12, marginBottom: 5 }}>
              <span className="muted">Flashcards due for review</span>
              <span style={{ fontWeight: 600 }}>
                {dueCards} / {counts.flashcardCount}
              </span>
            </div>
            <ProgressBar pct={Math.round(((counts.flashcardCount - dueCards) / counts.flashcardCount) * 100)} />
            <div className="spread" style={{ fontSize: 12, marginTop: 12, marginBottom: 5 }}>
              <span className="muted">Practice bank attempted</span>
              <span style={{ fontWeight: 600 }}>
                {attemptedQ} / {counts.practice}
              </span>
            </div>
            <ProgressBar pct={Math.round((attemptedQ / counts.practice) * 100)} />
            <div className="row wrap" style={{ gap: 7, marginTop: 14 }}>
              <button className="btn" onClick={() => onNavigate({ section: 'practice' })}>
                <Play size={13} /> Start practicing
              </button>
              <button className="btn" onClick={() => onNavigate({ section: 'flashcards' })}>
                <Copy size={13} /> Review {dueCards} cards
              </button>
              <button className="btn" onClick={() => onNavigate({ section: 'focus' })}>
                <GraduationCap size={13} /> Professor priority
              </button>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="eyebrow">
            <Flame size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Highest-yield right now
          </div>
          <ul className="list-reset" style={{ marginTop: 8 }}>
            {topCrimes.map((c) => (
              <li key={c.id} style={{ marginBottom: 6 }}>
                <button
                  className="choice"
                  style={{ marginBottom: 0, padding: '9px 12px' }}
                  onClick={() => onNavigate({ section: 'library', crimeId: c.id })}
                >
                  <span className="letter" style={{ fontSize: 9.5 }}>
                    {c.rawArticle.slice(0, 4)}
                  </span>
                  <span style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, display: 'block' }}>{c.name}</span>
                    <span className="muted" style={{ fontSize: 11.3 }}>
                      Vallente ×{c.vallenteExamCount} · Bar ×{c.barQuamtoCount} · {c.titleCode}
                    </span>
                  </span>
                  <ArrowRight size={14} style={{ color: 'var(--text-mute)', marginTop: 3 }} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel">
        <div className="spread" style={{ marginBottom: 10 }}>
          <div>
            <div className="eyebrow">
              <GraduationCap size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
              IF I HAVE LIMITED TIME, WHAT SHOULD I MASTER FIRST?
            </div>
            <div style={{ fontSize: 12.5 }} className="muted">
              Ranked from the 107 uploaded Vallente exam items, 150 Bar items, and the KPB/Blue Notes emphasis.
            </div>
          </div>
          <button className="btn sm" onClick={() => onNavigate({ section: 'focus' })}>
            Full priority guide
          </button>
        </div>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.75 }}>
          {professorFocus.limitedTimeGuide.slice(0, 5).map((g) => (
            <li key={g.rank} style={{ marginBottom: 4 }}>
              <strong>{g.headline}</strong>{' '}
              <span className="muted" style={{ fontSize: 12 }}>
                — {g.reason}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid c3">
        <QuickCard
          icon={<Library size={16} />}
          title="Open the Crime Library"
          body="273 crimes, each with its modes, exact elements, element analysis, doctrines, and five-tier examples."
          action={() => onNavigate({ section: 'library' })}
        />
        <QuickCard
          icon={<Copy size={16} />}
          title="Start a flashcard deck"
          body={`${flashcards.length} cards across 7 recall modes with SM-2 spaced repetition.`}
          action={() => onNavigate({ section: 'flashcards' })}
        />
        <QuickCard
          icon={<ListChecks size={16} />}
          title="Answer practice questions"
          body={`${counts.practice} MCQs with the strict six-part explanation, distractor analysis, and a one-fact variation.`}
          action={() => onNavigate({ section: 'practice' })}
        />
      </section>

      {weakest.length ? (
        <section className="panel">
          <div className="eyebrow">
            <AlertTriangle size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Your weakest questions
          </div>
          <ul className="list-reset" style={{ marginTop: 8 }}>
            {weakest.map((w) => (
              <li key={w.id} style={{ fontSize: 12.8, marginBottom: 4 }} className="row">
                <span className="pill red">{w.id}</span>
                <span className="muted">
                  {Math.round(w.acc * 100)}% correct over {w.attempts} attempt{w.attempts > 1 ? 's' : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function QuickCard({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action: () => void;
}) {
  return (
    <button
      className="panel"
      style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 6 }}
      onClick={action}
    >
      <div className="row" style={{ color: 'var(--accent)' }}>
        {icon}
        <strong style={{ fontSize: 13.5, color: 'var(--text)' }}>{title}</strong>
      </div>
      <span className="muted" style={{ fontSize: 12.3, lineHeight: 1.55 }}>
        {body}
      </span>
    </button>
  );
}

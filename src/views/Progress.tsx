import { useMemo } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { crimes, practiceQuestions, flashcards, counts, crimeById } from '../lib/data';
import { Stat, ProgressBar } from '../components/ui';
import { useDifficulty, useQuestionStats, useSrs, useStudied } from '../lib/storage';
import type { NavTarget } from '../App';

export default function Progress({ onNavigate }: { onNavigate: (t: NavTarget) => void }) {
  const { stats } = useQuestionStats();
  const { studied } = useStudied();
  const { entries } = useDifficulty();
  const { srs } = useSrs();

  const answered = Object.values(stats).reduce((s, v) => s + v.attempts, 0);
  const correct = Object.values(stats).reduce((s, v) => s + v.correct, 0);
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0;

  const byTitle = useMemo(() => {
    const map = new Map<string, { total: number; studied: number; order: number }>();
    for (const c of crimes) {
      const cur = map.get(c.titleCode) ?? { total: 0, studied: 0, order: Number.MAX_SAFE_INTEGER };
      cur.total += 1;
      cur.order = Math.min(cur.order, c.articleSort ?? Number.MAX_SAFE_INTEGER);
      if (studied.includes(c.id)) cur.studied += 1;
      map.set(c.titleCode, cur);
    }
    return Array.from(map.entries())
      .map(([code, v]) => ({ code, ...v }))
      .sort((a, b) => a.order - b.order);
  }, [studied]);

  const byArticle = useMemo(() => {
    return [...studied]
      .map((id) => crimeById.get(id))
      .filter(Boolean)
      .sort((a, b) => (a!.articleSort ?? 0) - (b!.articleSort ?? 0))
      .slice(0, 40);
  }, [studied]);

  const byLevel = useMemo(() => {
    const map = new Map<number, { total: number; attempted: number; correct: number }>();
    for (const q of practiceQuestions) {
      const cur = map.get(q.level) ?? { total: 0, attempted: 0, correct: 0 };
      cur.total += 1;
      if (stats[q.id]) {
        cur.attempted += 1;
        if (stats[q.id].lastCorrect) cur.correct += 1;
      }
      map.set(q.level, cur);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [stats]);

  const missed = useMemo(
    () =>
      Object.entries(stats)
        .filter(([, v]) => !v.lastCorrect)
        .sort((a, b) => b[1].attempts - a[1].attempts)
        .slice(0, 12)
        .map(([id]) => practiceQuestions.find((q) => q.id === id))
        .filter(Boolean),
    [stats],
  );

  const masteredCards = Object.values(srs).filter((s) => s.interval >= 21).length;
  const dueCards = flashcards.filter((c) => !srs[c.id] || srs[c.id].due <= Date.now()).length;
  const studiedPct = Math.round((studied.length / counts.crimes) * 100);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section>
        <div className="eyebrow">
          <TrendingUp size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Progress tracker
        </div>
        <h2 className="section-title">What you have actually mastered</h2>
        <p className="muted" style={{ fontSize: 12.5, marginTop: 0 }}>
          Studying is tracked separately from mastery. Opening a card never marks it mastered — only your own grading
          does.
        </p>
      </section>

      <section className="grid c4">
        <Stat k="Crimes opened" v={`${studied.length}/${counts.crimes}`} s={`${studiedPct}% coverage`} />
        <Stat k="Questions answered" v={answered} s={`${correct} correct`} />
        <Stat k="Accuracy" v={`${accuracy}%`} s="last attempt per question" />
        <Stat k="Flashcards mastered" v={masteredCards} s={`${dueCards} due now`} />
      </section>

      <section className="panel">
        <div className="spread" style={{ marginBottom: 6 }}>
          <div className="eyebrow" style={{ margin: 0 }}>
            Coverage by Title
          </div>
          <span className="muted" style={{ fontSize: 11.5 }}>
            {studied.length} of {counts.crimes} crimes opened at least once
          </span>
        </div>
        <ProgressBar pct={studiedPct} />
        <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
          {byTitle.map((t) => {
            const pct = t.total ? Math.round((t.studied / t.total) * 100) : 0;
            return (
              <div key={t.code}>
                <div className="spread" style={{ fontSize: 11.8, marginBottom: 3 }}>
                  <span style={{ fontWeight: 600 }}>{t.code}</span>
                  <span className="muted">
                    {t.studied}/{t.total} · {pct}%
                  </span>
                </div>
                <ProgressBar pct={pct} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid c2">
        <div className="panel">
          <div className="eyebrow">Accuracy by difficulty level</div>
          <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
            {byLevel.map(([level, v]) => {
              const pct = v.attempted ? Math.round((v.correct / v.attempted) * 100) : 0;
              return (
                <div key={level}>
                  <div className="spread" style={{ fontSize: 11.8, marginBottom: 3 }}>
                    <span style={{ fontWeight: 600 }}>Level {level}</span>
                    <span className="muted">
                      {v.attempted}/{v.total} attempted · {pct}% correct
                    </span>
                  </div>
                  <ProgressBar pct={pct} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <div className="eyebrow">Personal difficulty tags</div>
          <div className="grid c2" style={{ marginTop: 8 }}>
            {['Need to memorize', 'Frequently confused', 'Need to understand', 'Need more practice', 'Already mastered'].map(
              (t) => (
                <Stat key={t} k={t} v={entries.filter((e) => e.tag === t).length} />
              ),
            )}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="eyebrow">Progress by article (crimes you have opened)</div>
        {byArticle.length === 0 ? (
          <div className="empty">Open a crime in the library and it will appear here.</div>
        ) : (
          <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
            {byArticle.map((c) => (
              <button
                key={c!.id}
                className="chip"
                onClick={() => onNavigate({ section: 'library', crimeId: c!.id })}
              >
                {c!.article} — {c!.name.length > 34 ? `${c!.name.slice(0, 34)}…` : c!.name}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <div className="eyebrow">
          <AlertTriangle size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Most frequently missed
        </div>
        {missed.length === 0 ? (
          <div className="empty">No missed questions recorded yet.</div>
        ) : (
          <ul className="list-reset" style={{ marginTop: 8 }}>
            {missed.map((q) => (
              <li key={q!.id} style={{ marginBottom: 6 }}>
                <button className="choice" style={{ marginBottom: 0 }} onClick={() => onNavigate({ section: 'practice' })}>
                  <span className="letter">{q!.level}</span>
                  <span style={{ flex: 1 }}>
                    <span style={{ fontWeight: 600, display: 'block', fontSize: 12.8 }}>{q!.topic}</span>
                    <span className="muted" style={{ fontSize: 11.2 }}>
                      {q!.id} · {q!.module}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <div className="eyebrow">
          <CheckCircle2 size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Upcoming flashcard reviews
        </div>
        <div className="grid c3" style={{ marginTop: 8 }}>
          <Stat k="Due now" v={dueCards} />
          <Stat k="Scheduled" v={Object.values(srs).filter((s) => s.due > Date.now()).length} />
          <Stat k="Mastered (21d+)" v={masteredCards} />
        </div>
      </section>
    </div>
  );
}

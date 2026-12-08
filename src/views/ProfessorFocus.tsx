import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Timer, FileText, Quote } from 'lucide-react';
import { professorFocus, vallenteExams, crimeById, sourcesManifest } from '../lib/data';
import { DeckShell, Collapse, BookmarkButton } from '../components/ui';
import { useClampedIndex, useDeckKeyboard } from '../lib/hooks';

type Tab = 'priority' | 'limited' | 'patterns' | 'exams' | 'method';

export default function ProfessorFocusView({ initialCrimeId }: { initialCrimeId?: string }) {
  const [tab, setTab] = useState<Tab>('limited');

  useEffect(() => {
    if (initialCrimeId) setTab('exams');
  }, [initialCrimeId]);

  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          <GraduationCap size={12} style={{ verticalAlign: -1, marginRight: 6 }} />
          {professorFocus.professor.name} · {professorFocus.professor.course}
        </div>
        <div className="filter-rail" style={{ maxWidth: '100%' }}>
          <div className="rail-items">
            <button className={`chip ${tab === 'limited' ? 'active' : ''}`} onClick={() => setTab('limited')}>
              Limited-time guide
            </button>
            <button className={`chip ${tab === 'priority' ? 'active' : ''}`} onClick={() => setTab('priority')}>
              Priority tiers
            </button>
            <button className={`chip ${tab === 'patterns' ? 'active' : ''}`} onClick={() => setTab('patterns')}>
              Signature patterns
            </button>
            <button className={`chip ${tab === 'exams' ? 'active' : ''}`} onClick={() => setTab('exams')}>
              Past exam items
            </button>
            <button className={`chip ${tab === 'method' ? 'active' : ''}`} onClick={() => setTab('method')}>
              Method & sources
            </button>
          </div>
        </div>
      </div>

      {tab === 'limited' ? <LimitedTime /> : null}
      {tab === 'priority' ? <PriorityTiers /> : null}
      {tab === 'patterns' ? <Patterns /> : null}
      {tab === 'exams' ? <ExamItems initialCrimeId={initialCrimeId} /> : null}
      {tab === 'method' ? <Method /> : null}
    </div>
  );
}

function LimitedTime() {
  const [open, setOpen] = useState<number | null>(1);
  return (
    <div className="deck-card">
      <div className="eyebrow">
        <Timer size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
        IF I HAVE LIMITED TIME, WHAT SHOULD I MASTER FIRST?
      </div>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Ranked by evidence, not by guesswork</h2>
      <p className="muted" style={{ fontSize: 12.4, lineHeight: 1.6, marginTop: 0 }}>
        {professorFocus.professor.disclaimer}
      </p>

      <div style={{ marginTop: 12 }}>
        {professorFocus.limitedTimeGuide.map((g) => (
          <div
            key={g.rank}
            className="card"
            style={{
              marginBottom: 8,
              borderLeft: `4px solid ${g.rank <= 3 ? 'var(--red)' : g.rank <= 5 ? 'var(--orange)' : 'var(--blue)'}`,
            }}
          >
            <button
              className="collapse-head"
              onClick={() => setOpen(open === g.rank ? null : g.rank)}
              aria-expanded={open === g.rank}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 7,
                  background: 'var(--bg-sunken)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: 'var(--text-soft)',
                  flexShrink: 0,
                }}
              >
                {g.rank}
              </span>
              <span style={{ flex: 1, textAlign: 'left', fontWeight: 620, fontSize: 13.4 }}>{g.headline}</span>
            </button>
            {open === g.rank ? (
              <div style={{ padding: '0 14px 13px' }}>
                <div className="note orange" style={{ fontSize: 12.5, marginBottom: 8 }}>
                  <strong>Why this rank:</strong> {g.reason}
                </div>
                <div className="eyebrow">What to do in this sitting</div>
                <ul style={{ margin: '3px 0 8px', paddingLeft: 18, fontSize: 12.7, lineHeight: 1.7 }}>
                  {g.mustDo.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
                <div className="row wrap" style={{ gap: 5 }}>
                  {g.linkedCrimes.map((c) => {
                    const crime = crimeById.get(c);
                    return crime ? (
                      <span key={c} className="pill blue" style={{ fontSize: 10.5 }}>
                        {crime.article} — {crime.name}
                      </span>
                    ) : (
                      <span key={c} className="pill" style={{ fontSize: 10.5 }}>
                        {c}
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function PriorityTiers() {
  const [tier, setTier] = useState<number | 'all'>('all');
  const list = useMemo(
    () => (tier === 'all' ? professorFocus.tiers1_3 : professorFocus.tiers1_3.filter((t) => t.priorityTier === tier)),
    [tier],
  );

  return (
    <div className="deck-card">
      <div className="eyebrow">Evidence-based priority classification</div>
      <h2 style={{ fontSize: 21, marginBottom: 8 }}>Professor's high-priority topics</h2>
      <div className="grid c4" style={{ gap: 8, marginBottom: 12 }}>
        {professorFocus.priorityTiers.map((t) => (
          <div key={t.tier} className="panel" style={{ padding: 10 }}>
            <div className="pill orange" style={{ fontSize: 10 }}>
              Tier {t.tier}
            </div>
            <div style={{ fontSize: 12.3, fontWeight: 650, margin: '5px 0 3px' }}>{t.label}</div>
            <div className="muted" style={{ fontSize: 11.2, lineHeight: 1.5 }}>
              {t.description}
            </div>
          </div>
        ))}
      </div>

      <div className="row wrap" style={{ gap: 6, marginBottom: 10 }}>
        <button className={`chip ${tier === 'all' ? 'active' : ''}`} onClick={() => setTier('all')}>
          All ({professorFocus.tiers1_3.length})
        </button>
        {[1, 2, 3].map((t) => (
          <button key={t} className={`chip ${tier === t ? 'active' : ''}`} onClick={() => setTier(t)}>
            Tier {t} ({professorFocus.tiers1_3.filter((x) => x.priorityTier === t).length})
          </button>
        ))}
      </div>

      <div style={{ maxHeight: '46vh', overflowY: 'auto' }}>
        <div className="table-wrap">
          <table className="cmp" style={{ minWidth: 720 }}>
            <thead>
              <tr>
                <th>Article</th>
                <th>Crime</th>
                <th>Vallente exams</th>
                <th>Bar / QuAMTO</th>
                <th>Professor label</th>
                <th>Tier</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.crimeId}>
                  <td style={{ whiteSpace: 'nowrap' }}>{r.article}</td>
                  <td style={{ fontWeight: 550 }}>{r.name}</td>
                  <td style={{ textAlign: 'center' }}>{r.vallenteExamCount}</td>
                  <td style={{ textAlign: 'center' }}>{r.barQuamtoCount}</td>
                  <td className="muted" style={{ fontSize: 11.5 }}>
                    {r.professorPriority}
                  </td>
                  <td>
                    <span className="pill orange">{r.priorityTier}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="note orange" style={{ marginTop: 12, fontSize: 12.4 }}>
        Tier 4: legally important articles with limited professor-specific evidence. They appear in the Crime Library with
        full statutory coverage, but they are not prioritized for the limited-time plan.
      </div>
    </div>
  );
}

function Patterns() {
  return (
    <div className="deck-card">
      <div className="eyebrow">Signature exam patterns (2016–2025)</div>
      <h2 style={{ fontSize: 21, marginBottom: 10 }}>How Dean Vallente builds a question</h2>
      {professorFocus.signaturePatterns.map((p) => (
        <Collapse key={p.pattern} title={p.pattern} subtitle={p.evidence.slice(0, 120) + '…'}>
          <div className="eyebrow">Where it appears</div>
          <p style={{ fontSize: 12.8, lineHeight: 1.6, margin: '3px 0 10px' }}>{p.evidence}</p>
          <div className="note green" style={{ fontSize: 12.6 }}>
            <strong>Why it matters:</strong> {p.whyItMatters}
          </div>
          <div className="row wrap" style={{ gap: 5, marginTop: 10 }}>
            {p.articles.map((a) => {
              const crime = crimeById.get(a);
              return (
                <span key={a} className="pill blue" style={{ fontSize: 10.5 }}>
                  {crime ? `${crime.article} — ${crime.name}` : a}
                </span>
              );
            })}
          </div>
        </Collapse>
      ))}
    </div>
  );
}

function ExamItems({ initialCrimeId }: { initialCrimeId?: string }) {
  const [exam, setExam] = useState<string>('all');
  const exams = useMemo(() => Array.from(new Set(vallenteExams.map((v) => v.exam))), []);
  const items = useMemo(() => {
    let list = vallenteExams;
    if (exam !== 'all') list = list.filter((v) => v.exam === exam);
    if (initialCrimeId) {
      const crime = crimeById.get(initialCrimeId);
      if (crime) list = list.filter((v) => v.articles.includes(crime.rawArticle));
    }
    return list;
  }, [exam, initialCrimeId]);

  const { index, setIndex, next, prev } = useClampedIndex(items.length);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => setShowAnswer(false), [index]);

  useDeckKeyboard({
    onNext: () => { next(); setShowAnswer(false); },
    onPrev: () => { prev(); setShowAnswer(false); },
    onFlip: () => setShowAnswer((s) => !s),
  });

  const item = items[index];

  return (
    <div>
      <div className="card" style={{ padding: 10, marginBottom: 12 }}>
        <div className="row wrap" style={{ gap: 6 }}>
          <FileText size={13} className="muted" />
          <select className="select" style={{ fontSize: 12, padding: '5px 10px' }} value={exam} onChange={(e) => { setExam(e.target.value); setIndex(0); }}>
            <option value="all">All exams (2016–2025)</option>
            {exams.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
          <span className="muted" style={{ fontSize: 11.5 }}>
            {items.length} item{items.length === 1 ? '' : 's'} · every item is labeled with its provenance
          </span>
        </div>
      </div>

      <DeckShell
        count={items.length}
        index={index}
        onPrev={() => { prev(); setShowAnswer(false); }}
        onNext={() => { next(); setShowAnswer(false); }}
        onFlip={() => setShowAnswer((s) => !s)}
        flipLabel={showAnswer ? 'Hide answer' : 'Reveal samplex answer'}
        hint="Space to reveal · ← → to navigate"
      >
        {item ? (
          <div className="deck-card">
            <div className="row wrap" style={{ gap: 6, marginBottom: 10 }}>
              <span
                className="pill"
                style={
                  item.category === 'Actual Past Exam Question'
                    ? { background: 'var(--green-soft)', color: 'var(--green)', borderColor: 'var(--green)' }
                    : { background: 'var(--orange-soft)', color: 'var(--orange)', borderColor: 'var(--orange)' }
                }
              >
                {item.category}
              </span>
              <span className="pill blue">
                {item.exam} · Q{item.questionNumber}
              </span>
              <span style={{ marginLeft: 'auto' }}>
                <BookmarkButton
                  entry={{
                    key: `exam:${item.id}`,
                    kind: 'question',
                    label: `${item.exam} Q${item.questionNumber}`,
                    detail: item.category,
                  }}
                />
              </span>
            </div>

            <p style={{ fontSize: 13.4, lineHeight: 1.65, whiteSpace: 'pre-wrap', margin: '0 0 12px' }}>
              {item.prompt}
            </p>

            {showAnswer ? (
              <div className="note green" style={{ fontSize: 12.8, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                <Quote size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                <strong>Sample / model answer from the uploaded material:</strong>
                {'\n'}
                {item.samplexAnswer || 'No model answer was captured for this item in the uploaded file.'}
              </div>
            ) : (
              <div className="muted" style={{ fontSize: 11.8 }}>
                Answer this yourself before revealing the model answer. Press <span className="kbd">Space</span>.
              </div>
            )}

            <div className="row wrap" style={{ gap: 5, marginTop: 12 }}>
              <span className="pill" style={{ fontSize: 10.5 }}>
                Source file: {item.sourceFile}
              </span>
              {item.articles.slice(0, 12).map((a) => (
                <span key={a} className="pill purple" style={{ fontSize: 10.5 }}>
                  Art. {a}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="deck-card empty">No exam items match this filter.</div>
        )}
      </DeckShell>
    </div>
  );
}

function Method() {
  return (
    <div className="deck-card">
      <div className="eyebrow">Method & source reliability</div>
      <h2 style={{ fontSize: 21 }}>How this knowledge base was built</h2>

      <div className="eyebrow" style={{ marginTop: 14 }}>
        Source hierarchy applied
      </div>
      <ol style={{ margin: '4px 0 14px', paddingLeft: 20, fontSize: 12.9, lineHeight: 1.75 }}>
        <li>Applicable statutes and their amendments (RPC as amended by R.A. 10951, R.A. 11648, R.A. 10158, R.A. 10591, R.A. 11479, etc.)</li>
        <li>Controlling Philippine Supreme Court decisions and established jurisprudence</li>
        <li>Uploaded authoritative legal references (2025 Ateneo Blue Notes; KPB Crim II Vallente reviewer)</li>
        <li>Bar examination suggested answers (UST QuAMTO 1987–2023)</li>
        <li>Professor's class notes and transcripts (KPB reviewer annotations)</li>
        <li>Other reviewers and supplementary materials</li>
      </ol>

      <div className="eyebrow">Incremental ingestion log</div>
      <ol style={{ margin: '4px 0 14px', paddingLeft: 20, fontSize: 12.9, lineHeight: 1.75 }}>
        {professorFocus.methodology.map((m) => (
          <li key={m.step}>{m.description}</li>
        ))}
      </ol>

      <div className="eyebrow">
        Documents processed — {sourcesManifest.totalDocuments} of {sourcesManifest.totalDocuments} (
        {sourcesManifest.totalPages} pages, {sourcesManifest.totalOcrPages} OCR'd)
      </div>
      <div className="note green" style={{ fontSize: 12.4, marginBottom: 10 }}>
        {sourcesManifest.ingestionStatus}
      </div>
      <div className="table-wrap" style={{ marginBottom: 14 }}>
        <table className="cmp" style={{ minWidth: 700 }}>
          <thead>
            <tr>
              <th>#</th>
              <th>Document</th>
              <th>Class</th>
              <th>Pages</th>
              <th>What it was used for</th>
            </tr>
          </thead>
          <tbody>
            {sourcesManifest.documents.map((d) => (
              <tr key={d.index}>
                <td>{d.index}</td>
                <td style={{ fontWeight: 550 }}>{d.title}</td>
                <td className="muted">{d.classification}</td>
                <td style={{ textAlign: 'center' }}>{d.pages}</td>
                <td className="muted">{d.usedFor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="eyebrow">Evidence classification</div>
      <div style={{ display: 'grid', gap: 6 }}>
        {Object.entries(professorFocus.evidenceClassification).map(([k, v]) => (
          <div key={k} className="note blue" style={{ fontSize: 12.4 }}>
            <strong>{k}:</strong> {v}
          </div>
        ))}
      </div>

      <div className="eyebrow" style={{ marginTop: 14 }}>
        Conflicts flagged in the uploaded materials
      </div>
      {sourcesManifest.conflictsFlagged.map((c) => (
        <div key={c.id} className="note red" style={{ fontSize: 12.5, marginBottom: 6 }}>
          <strong>
            {c.id} · {c.topic}:
          </strong>{' '}
          {c.issue} <em>Handling:</em> {c.handling}
        </div>
      ))}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { Crime } from '../types';
import { crimeById, getExamples, vallenteById, quamtoItems } from '../lib/data';
import { Collapse, DifficultyBar, BookmarkButton, TagPicker, Warning, Legend } from './ui';
import { splitLeadingNumber, stripLeadingNumber } from '../lib/fmt';

export function ModeBlock({ crime, modeIdx }: { crime: Crime; modeIdx: number }) {
  const mode = crime.modes[modeIdx];
  const [inspect, setInspect] = useState<number | null>(null);
  if (!mode) return null;

  return (
    <div>
      <div className="row" style={{ gap: 8, marginBottom: 8, alignItems: 'flex-start' }}>
        <span className="pill purple" style={{ flexShrink: 0 }}>
          Mode {modeIdx + 1}
        </span>
        <div style={{ fontWeight: 650, fontSize: 14 }}>{mode.modeTitle}</div>
      </div>
      {mode.mnemonic ? (
        <div className="note blue" style={{ marginBottom: 10 }}>
          <strong>Mnemonic:</strong> {mode.mnemonic}
        </div>
      ) : null}
      <div className="eyebrow">Exact elements — as formulated in the statute and controlling jurisprudence</div>
      <ol className="element-list">
        {mode.elements.map((el, i) => (
          <li key={i}>
            <div style={{ display: 'flex', gap: 8 }}>
              <span style={{ flex: 1 }}>{stripLeadingNumber(el.exactWording)}</span>
              <button
                className="chip"
                style={{ fontSize: 10.5, padding: '2px 8px', flexShrink: 0 }}
                onClick={() => setInspect(inspect === i ? null : i)}
              >
                {inspect === i ? 'Hide' : 'Inspect'}
              </button>
            </div>
            {inspect === i ? (
              <div className="card" style={{ padding: 13, marginTop: 8, background: 'var(--bg-sunken)' }}>
                <ElemRow k="Meaning" v={el.meaning} />
                <ElemRow k="What must be proven" v={el.whatMustBeProven} />
                <ElemRow k="Facts that satisfy it" v={el.satisfyingFacts} tone="green" />
                <ElemRow k="Facts NOT sufficient" v={el.insufficientFacts} tone="red" />
                <ElemRow k="Common misconception" v={el.commonMisconception} tone="orange" />
                <ElemRow k="Exception / qualification" v={el.exceptionOrQualification} tone="orange" />
                <ElemRow k="Memory aid" v={el.memoryAid} tone="blue" />
                <div style={{ marginTop: 10 }}>
                  <TagPicker
                    entry={{
                      key: `element:${crime.id}:${modeIdx}:${i}`,
                      label: `${crime.name} — ${mode.modeTitle} — Element ${i + 1}`,
                      crimeId: crime.id,
                    }}
                  />
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ol>
      {mode.source ? (
        <div className="muted" style={{ fontSize: 11, marginTop: 6 }}>
          Source: {mode.source}
        </div>
      ) : null}
    </div>
  );
}

function ElemRow({ k, v, tone }: { k: string; v?: string; tone?: 'green' | 'red' | 'orange' | 'blue' }) {
  if (!v) return null;
  const color =
    tone === 'green'
      ? 'var(--green)'
      : tone === 'red'
        ? 'var(--red)'
        : tone === 'orange'
          ? 'var(--orange)'
          : tone === 'blue'
            ? 'var(--blue)'
            : 'var(--text-mute)';
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color, fontWeight: 700 }}>
        {k}
      </div>
      <div style={{ fontSize: 12.8, color: 'var(--text-soft)', lineHeight: 1.55 }}>{v}</div>
    </div>
  );
}

export function CrimeCard({ crime }: { crime: Crime }) {
  const examples = useMemo(() => getExamples(crime.id), [crime.id]);
  const examItems = crime.vallenteExamIds.map((id) => vallenteById.get(id)).filter(Boolean);
  const barItems = quamtoItems.filter((q) => crime.barQuamtoIds.includes(q.id));
  const related = crime.relatedCrimeIds.map((id) => crimeById.get(id)).filter(Boolean);

  return (
    <div className="deck-card">
      <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="eyebrow">
            {crime.lawType} · {crime.article} · {crime.titleCode}
          </div>
          <h2 style={{ fontSize: 24, lineHeight: 1.2, marginBottom: 5 }}>{crime.name}</h2>
          <div className="muted" style={{ fontSize: 12.5 }}>
            {crime.titleName}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
          <BookmarkButton
            entry={{
              key: `crime:${crime.id}`,
              kind: 'crime',
              crimeId: crime.id,
              article: crime.article,
              crimeName: crime.name,
              label: `${crime.article} — ${crime.name}`,
              detail: crime.titleName,
            }}
          />
          <DifficultyBar value={crime.difficulty} />
        </div>
      </div>

      <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
        <span className="pill blue">{crime.modes.length} punishable act{crime.modes.length > 1 ? 's' : ''}</span>
        <span className="pill green">
          {crime.modes.reduce((s, m) => s + m.elements.length, 0)} elements
        </span>
        {crime.vallenteExamCount > 0 ? (
          <span className="pill orange">Vallente exams ×{crime.vallenteExamCount}</span>
        ) : null}
        {crime.barQuamtoCount > 0 ? (
          <span className="pill purple">Bar / QuAMTO ×{crime.barQuamtoCount}</span>
        ) : null}
        <span className="pill">{crime.professorPriority}</span>
      </div>

      <div style={{ marginTop: 16 }}>
        <Collapse title="1 · Identification & amendments" defaultOpen>
          <dl style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
            <Row k="Applicable law" v={crime.lawType} />
            <Row k="Article / section" v={crime.article} />
            <Row k="Title / chapter" v={`${crime.titleCode} — ${crime.titleName}`} />
            <Row k="Classification" v={crime.classification} />
            <Row
              k="Amendments"
              v={crime.amendments.length ? crime.amendments.join(' · ') : 'No amendment identified in the uploaded materials.'}
            />
            <Row k="Nature of the offense" v={crime.natureOfOffense} />
          </dl>
        </Collapse>

        <Collapse title="2 · Legal definition (exact statutory text, then plain explanation)">
          <div className="eyebrow">Exact statutory / legal provision</div>
          <p
            style={{
              fontFamily: 'var(--serif)',
              fontSize: 13.6,
              lineHeight: 1.62,
              background: 'var(--bg-sunken)',
              borderLeft: '3px solid var(--blue)',
              padding: '11px 14px',
              borderRadius: '0 9px 9px 0',
              marginTop: 4,
              whiteSpace: 'pre-wrap',
              color: 'var(--text)',
            }}
          >
            {crime.statutoryDefinition}
          </p>
          <div className="eyebrow" style={{ marginTop: 12 }}>
            Plain explanation
          </div>
          <p style={{ fontSize: 13.3, lineHeight: 1.62, color: 'var(--text-soft)', margin: 0 }}>
            {crime.plainExplanation}
          </p>
        </Collapse>

        <Collapse
          title="3 · Punishable acts / modes of commission"
          subtitle="Each mode is separated. Elements of distinct modes are never merged."
          defaultOpen
        >
          {crime.modes.map((_mode, i) => (
            <div key={i} style={{ marginBottom: i < crime.modes.length - 1 ? 14 : 0 }}>
              <ModeBlock crime={crime} modeIdx={i} />
              {i < crime.modes.length - 1 ? <div className="divider" /> : null}
            </div>
          ))}
        </Collapse>

        <Collapse title="4 · Element-by-element analysis" subtitle="Exact wording · meaning · proof · misconceptions · exceptions · memory aids">
          {crime.modes.map((mode, i) => (
            <div key={i} style={{ marginBottom: 14 }}>
              <div className="pill purple" style={{ marginBottom: 8 }}>
                {mode.modeTitle}
              </div>
              {mode.elements.map((el, j) => (
                <div
                  key={j}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 9,
                    padding: 12,
                    marginBottom: 8,
                    background: 'var(--bg-sunken)',
                  }}
                >
                  <div style={{ fontWeight: 620, fontSize: 13, marginBottom: 7 }}>
                    Element {splitLeadingNumber(el.exactWording)?.[0] ?? j + 1}: {stripLeadingNumber(el.exactWording)}
                  </div>
                  <ElemRow k="Meaning" v={el.meaning} />
                  <ElemRow k="Proof required" v={el.whatMustBeProven} />
                  <ElemRow k="Satisfying facts" v={el.satisfyingFacts} tone="green" />
                  <ElemRow k="Insufficient facts" v={el.insufficientFacts} tone="red" />
                  <ElemRow k="Misconception" v={el.commonMisconception} tone="orange" />
                  <ElemRow k="Exception / qualification" v={el.exceptionOrQualification} tone="orange" />
                  <ElemRow k="Memory aid" v={el.memoryAid} tone="blue" />
                </div>
              ))}
            </div>
          ))}
        </Collapse>

        <Collapse title="5 · Doctrines, rules & jurisprudence">
          {crime.jurisprudence.length ? (
            <ul style={{ margin: '0 0 10px', paddingLeft: 18, fontSize: 13, lineHeight: 1.7 }}>
              {crime.jurisprudence.map((j, i) => (
                <li key={i}>{j}</li>
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ fontSize: 12.8, marginTop: 0 }}>
              No specific case name is extracted from the uploaded materials for this article. Rely on the statutory text
              above and verify any doctrinal claim against the controlling decision — flagged as needing verification.
            </p>
          )}
          {crime.stages?.ruleSummary ? (
            <div className="note orange">
              <strong>Stages of execution:</strong> {crime.stages.ruleSummary}
            </div>
          ) : null}
          <div style={{ marginTop: 10 }}>
            <div className="eyebrow">Sources used for this card</div>
            <div className="row wrap" style={{ gap: 6 }}>
              {crime.sources.map((s, i) => (
                <span key={i} className="pill">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </Collapse>

        <Collapse title="6 · Five-tier examples & hypotheticals">
          {examples ? (
            <div style={{ display: 'grid', gap: 9 }}>
              <Ex label="Simple" text={examples.simple} />
              <Ex label="Bar-level" text={examples.barLevel} />
              <Ex label="Tricky" text={examples.tricky} />
              <Ex label="Closely related crime" text={examples.relatedCrime} />
              <Ex label="Slight change of fact" text={examples.factChange} />
            </div>
          ) : null}
        </Collapse>

        <Collapse title="7 · Bar & Professor exam relevance" subtitle="Every item is labeled with its provenance">
          {examItems.length === 0 && barItems.length === 0 ? (
            <p className="muted" style={{ fontSize: 12.8, margin: 0 }}>
              No uploaded Vallente exam item or Bar/QuAMTO question is linked to this article. It appears in the statute
              and reviewer materials only — study it for coverage and as a comparator.
            </p>
          ) : null}
          {examItems.map((item) => (
            <div key={item!.id} className="card" style={{ padding: 12, marginBottom: 8 }}>
              <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
                <span className="pill orange">{item!.category}</span>
                <span className="pill">
                  {item!.exam} · Q{item!.questionNumber}
                </span>
              </div>
              <p style={{ fontSize: 12.8, lineHeight: 1.55, margin: 0, color: 'var(--text-soft)' }}>
                {item!.prompt.slice(0, 420)}
                {item!.prompt.length > 420 ? '…' : ''}
              </p>
            </div>
          ))}
          {barItems.slice(0, 6).map((item) => (
            <div key={item.id} className="card" style={{ padding: 12, marginBottom: 8 }}>
              <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
                <span className="pill blue">Bar / QuAMTO suggested answer</span>
                {item.barYears.map((y) => (
                  <span key={y} className="pill">
                    {y}
                  </span>
                ))}
              </div>
              <p style={{ fontSize: 12.8, lineHeight: 1.55, margin: 0, color: 'var(--text-soft)' }}>
                {item.question.slice(0, 380)}
                {item.question.length > 380 ? '…' : ''}
              </p>
            </div>
          ))}
        </Collapse>

        <Collapse title="8 · Related crimes & source excerpts">
          {related.length ? (
            <div className="row wrap" style={{ gap: 6, marginBottom: 12 }}>
              {related.map((r) => (
                <span key={r!.id} className="pill purple">
                  {r!.article} — {r!.name}
                </span>
              ))}
            </div>
          ) : null}
          <div className="eyebrow">2025 Ateneo Blue Notes excerpt</div>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              fontSize: 11.5,
              lineHeight: 1.5,
              background: 'var(--bg-sunken)',
              padding: 11,
              borderRadius: 8,
              maxHeight: 180,
              overflowY: 'auto',
              margin: '4px 0 12px',
              color: 'var(--text-soft)',
            }}
          >
            {crime.blueNotesExcerpt || 'No extract available.'}
          </pre>
          <div className="eyebrow">KPB Crim II (Vallente) excerpt</div>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              fontSize: 11.5,
              lineHeight: 1.5,
              background: 'var(--bg-sunken)',
              padding: 11,
              borderRadius: 8,
              maxHeight: 180,
              overflowY: 'auto',
              margin: '4px 0 0',
              color: 'var(--text-soft)',
            }}
          >
            {crime.kpbVallenteExcerpt || 'No extract available.'}
          </pre>
        </Collapse>

        <div style={{ marginTop: 14 }}>
          <div className="eyebrow">Mark this crime in your personal difficulty list</div>
          <TagPicker entry={{ key: `crime:${crime.id}`, label: `${crime.article} — ${crime.name}`, crimeId: crime.id }} />
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: '3px 0', borderBottom: '1px dashed var(--border)' }}>
      <dt style={{ width: 150, minWidth: 150, fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-mute)', fontWeight: 600, paddingTop: 2 }}>
        {k}
      </dt>
      <dd style={{ margin: 0, flex: 1, color: 'var(--text-soft)' }}>{v}</dd>
    </div>
  );
}

function Ex({ label, text }: { label: string; text: string }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <span className="pill blue" style={{ flexShrink: 0, height: 'fit-content' }}>
        {label}
      </span>
      <p style={{ margin: 0, fontSize: 12.9, lineHeight: 1.6, color: 'var(--text-soft)' }}>{text}</p>
    </div>
  );
}

export function CrimeMiniHeader({ crime }: { crime: Crime }) {
  return (
    <div className="row wrap" style={{ gap: 7 }}>
      <BookOpen size={14} style={{ color: 'var(--text-mute)' }} />
      <span className="pill blue">{crime.article}</span>
      <strong style={{ fontSize: 13.5 }}>{crime.name}</strong>
      <ArrowUpRight size={13} className="muted" />
    </div>
  );
}

export { Legend, Warning };

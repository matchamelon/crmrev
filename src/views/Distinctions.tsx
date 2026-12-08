import { useEffect, useState } from 'react';
import { ArrowRight, ArrowLeftRight, Repeat } from 'lucide-react';
import { distinctions, crimeById } from '../lib/data';
import { DeckShell, Warning, BookmarkButton, TagPicker } from '../components/ui';
import { useClampedIndex, useDeckKeyboard } from '../lib/hooks';
import QuickJump from '../components/QuickJump';

export default function Distinctions({ initialId }: { initialId?: string }) {
  const { index, setIndex, next, prev } = useClampedIndex(distinctions.length);
  const [showTable, setShowTable] = useState(false);
  const [variationIdx, setVariationIdx] = useState(0);

  useEffect(() => {
    if (initialId) {
      const i = distinctions.findIndex((d) => d.crimeA.id === initialId || d.crimeB.id === initialId);
      if (i >= 0) setIndex(i);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialId]);

  useDeckKeyboard({ onNext: () => { next(); setVariationIdx(0); }, onPrev: () => { prev(); setVariationIdx(0); } });

  const d = distinctions[index];
  if (!d) return <div className="empty">No distinction drills available.</div>;
  const crimeA = crimeById.get(d.crimeA.id);
  const crimeB = crimeById.get(d.crimeB.id);
  const variation = d.oneFactVariations[variationIdx];

  const rows: { label: string; a: string; b: string }[] = [
    { label: 'Legal basis', a: d.crimeA.legalBasis, b: d.crimeB.legalBasis },
    { label: 'Offender', a: d.crimeA.offender, b: d.crimeB.offender },
    { label: 'Punishable act / mode', a: d.crimeA.punishableAct, b: d.crimeB.punishableAct },
    { label: 'Required intent / rule', a: d.crimeA.requiredIntent, b: d.crimeB.requiredIntent },
    { label: 'DISTINGUISHING ELEMENT', a: d.crimeA.distinguishingElement, b: d.crimeB.distinguishingElement },
    {
      label: 'Exact elements of the crime',
      a: crimeA ? crimeA.modes.map((m) => m.modeTitle).join('; ') : 'See Crime Library',
      b: crimeB ? crimeB.modes.map((m) => m.modeTitle).join('; ') : 'See Crime Library',
    },
    {
      label: 'Stages of execution',
      a: crimeA?.stages?.ruleSummary ?? 'See Stages deck',
      b: crimeB?.stages?.ruleSummary ?? 'See Stages deck',
    },
    {
      label: 'Penalty considerations',
      a: crimeA ? `${crimeA.classification}` : '—',
      b: crimeB ? `${crimeB.classification}` : '—',
    },
  ];

  return (
    <div>
      <DeckShell
        count={distinctions.length}
        index={index}
        onPrev={() => { prev(); setVariationIdx(0); }}
        onNext={() => { next(); setVariationIdx(0); }}
        hint="← → for the next distinction"
        extraControls={
          <QuickJump
            items={distinctions}
            index={index}
            onSelect={(i) => {
              setIndex(i);
              setVariationIdx(0);
            }}
            label={(x, i) => `${i + 1}. ${x.crimeA.name} vs. ${x.crimeB.name}`}
          />
        }
      >
        <div className="deck-card">
          <div className="spread" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="eyebrow">{d.category}</div>
              <h2 style={{ fontSize: 21, lineHeight: 1.3 }}>{d.title}</h2>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn sm" onClick={() => setShowTable((s) => !s)}>
                <ArrowLeftRight size={13} /> {showTable ? 'Hide table' : 'Side-by-side table'}
              </button>
              <BookmarkButton
                entry={{
                  key: `distinction:${d.id}`,
                  kind: 'distinction',
                  crimeId: d.crimeA.id,
                  label: d.title,
                  detail: d.category,
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <Warning>{d.warningBanner}</Warning>
          </div>

          <div className="note blue" style={{ marginTop: 10 }}>
            <strong>Professor emphasis:</strong> {d.professorEmphasis}
          </div>

          <div className="grid c2" style={{ marginTop: 14 }}>
            <div className="panel" style={{ borderColor: 'color-mix(in srgb, var(--blue) 35%, var(--border))' }}>
              <div className="eyebrow" style={{ color: 'var(--blue)' }}>
                Crime A
              </div>
              <div style={{ fontWeight: 650, fontSize: 14.5 }}>{d.crimeA.name}</div>
              <div className="muted" style={{ fontSize: 11.5, marginBottom: 8 }}>
                {d.crimeA.legalBasis}
              </div>
              <Field k="Punishable act" v={d.crimeA.punishableAct} />
              <Field k="Required intent" v={d.crimeA.requiredIntent} />
              <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--green-soft)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--green)' }}>
                  DISTINGUISHING ELEMENT
                </div>
                <div style={{ fontSize: 12.6, color: 'var(--green)', lineHeight: 1.5 }}>
                  {d.crimeA.distinguishingElement}
                </div>
              </div>
            </div>
            <div className="panel" style={{ borderColor: 'color-mix(in srgb, var(--purple) 35%, var(--border))' }}>
              <div className="eyebrow" style={{ color: 'var(--purple)' }}>
                Crime B
              </div>
              <div style={{ fontWeight: 650, fontSize: 14.5 }}>{d.crimeB.name}</div>
              <div className="muted" style={{ fontSize: 11.5, marginBottom: 8 }}>
                {d.crimeB.legalBasis}
              </div>
              <Field k="Punishable act" v={d.crimeB.punishableAct} />
              <Field k="Required intent" v={d.crimeB.requiredIntent} />
              <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--green-soft)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--green)' }}>
                  DISTINGUISHING ELEMENT
                </div>
                <div style={{ fontSize: 12.6, color: 'var(--green)', lineHeight: 1.5 }}>
                  {d.crimeB.distinguishingElement}
                </div>
              </div>
            </div>
          </div>

          {showTable ? (
            <div className="table-wrap" style={{ marginTop: 14 }}>
              <table className="cmp">
                <thead>
                  <tr>
                    <th>Dimension</th>
                    <th>{d.crimeA.name}</th>
                    <th>{d.crimeB.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label}>
                      <td className="dim">{r.label}</td>
                      <td>{r.a}</td>
                      <td>{r.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="divider" />

          <div className="spread" style={{ marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div className="eyebrow">
                <Repeat size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                ONE-FACT-DIFFERENCE TRAINING
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                Only ONE fact changes at a time. Find the element it touches.
              </div>
            </div>
            <div className="filter-rail" style={{ maxWidth: '100%' }}>
              <span className="rail-label">Variation</span>
              <div className="rail-items">
                {d.oneFactVariations.map((v, i) => (
                  <button
                    key={i}
                    className={`chip ${i === variationIdx ? 'active' : ''}`}
                    onClick={() => setVariationIdx(i)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 14, background: 'var(--bg-sunken)' }}>
            <div className="grid c2" style={{ gap: 10 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-mute)' }}>
                  BASE SCENARIO
                </div>
                <p style={{ fontSize: 12.8, lineHeight: 1.55, margin: '3px 0 0' }}>{variation.baseFacts}</p>
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--orange)' }}>
                  THE ONE FACT THAT CHANGES
                </div>
                <p style={{ fontSize: 12.8, lineHeight: 1.55, margin: '3px 0 0', color: 'var(--text)' }}>
                  {variation.changedFact}
                </p>
              </div>
            </div>

            <div className="divider" style={{ margin: '12px 0' }} />

            <div className="grid c2" style={{ gap: 10 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--green)' }}>
                  ELEMENT / LEGAL RULE AFFECTED
                </div>
                <p style={{ fontSize: 12.8, lineHeight: 1.55, margin: '3px 0 0' }}>{variation.affectedElement}</p>
              </div>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--blue)' }}>
                  RESULTING CRIME
                </div>
                <div className="row" style={{ gap: 6, marginTop: 3 }}>
                  <ArrowRight size={14} style={{ color: 'var(--accent)' }} />
                  <strong style={{ fontSize: 13.4, color: 'var(--accent)' }}>{variation.resultingCrime}</strong>
                </div>
              </div>
            </div>

            <div className="note green" style={{ marginTop: 12 }}>
              <strong>Why it matters:</strong> {variation.explanation}
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <TagPicker entry={{ key: `distinction:${d.id}`, label: d.title, crimeId: d.crimeA.id }} />
          </div>
        </div>
      </DeckShell>
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div style={{ marginBottom: 7 }}>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--text-mute)' }}>{k}</div>
      <div style={{ fontSize: 12.6, lineHeight: 1.5, color: 'var(--text-soft)' }}>{v}</div>
    </div>
  );
}

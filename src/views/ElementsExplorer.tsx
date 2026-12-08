import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, KeyRound, Network } from 'lucide-react';
import { crimes, crimeById } from '../lib/data';
import { DeckShell, Legend, BookmarkButton, TagPicker } from '../components/ui';
import { useClampedIndex, useDeckKeyboard } from '../lib/hooks';
import type { Crime } from '../types';
import QuickJump from '../components/QuickJump';
import { elementText } from '../lib/fmt';

const EXPLORER_SET = crimes.filter((c) => c.modes.length > 0 || c.difficulty >= 4);

export default function ElementsExplorer({ initialCrimeId }: { initialCrimeId?: string }) {
  const [crimeId, setCrimeId] = useState<string>(
    initialCrimeId && crimeById.has(initialCrimeId) ? initialCrimeId : EXPLORER_SET[0]?.id ?? crimes[0].id,
  );
  const [modeIdx, setModeIdx] = useState(0);
  const [showText, setShowText] = useState(false);
  const [selectedElement, setSelectedElement] = useState<number | null>(null);
  const [compareMode, setCompareMode] = useState<number | null>(null);

  useEffect(() => {
    if (initialCrimeId && crimeById.has(initialCrimeId)) {
      setCrimeId(initialCrimeId);
      setModeIdx(0);
    }
  }, [initialCrimeId]);

  const crime = crimeById.get(crimeId)!;
  const mode = crime.modes[modeIdx] ?? crime.modes[0];

  const { index, setIndex, next, prev } = useClampedIndex(EXPLORER_SET.length);
  useEffect(() => {
    const i = EXPLORER_SET.findIndex((c) => c.id === crimeId);
    if (i >= 0) setIndex(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crimeId]);

  useDeckKeyboard({
    onNext: () => {
      // inside a card: advance modes first, then the crime
      if (modeIdx < crime.modes.length - 1) setModeIdx(modeIdx + 1);
      else {
        next();
        setModeIdx(0);
      }
    },
    onPrev: () => {
      if (modeIdx > 0) setModeIdx(modeIdx - 1);
      else {
        prev();
        setModeIdx(0);
      }
    },
  });

  const relatedCrimes = useMemo(
    () => crime.relatedCrimeIds.map((id) => crimeById.get(id)).filter(Boolean) as Crime[],
    [crime],
  );

  return (
    <div>
      <DeckShell
        count={EXPLORER_SET.length}
        index={index}
        onPrev={() => {
          prev();
          setModeIdx(0);
        }}
        onNext={() => {
          next();
          setModeIdx(0);
        }}
        hint="← → to change crime · click a node to inspect"
        extraControls={
          <QuickJump
            items={EXPLORER_SET}
            index={index}
            onSelect={(i) => {
              setIndex(i);
              setModeIdx(0);
            }}
            label={(c, i) => `${i + 1}. ${c.article} — ${c.name}`}
          />
        }
      >
        <div className="deck-card">
          <div className="spread" style={{ alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow">
                Visual elements explorer · {crime.article} · {crime.titleCode}
              </div>
              <h2 style={{ fontSize: 23 }}>{crime.name}</h2>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn sm" onClick={() => setShowText((s) => !s)}>
                <ArrowLeftRight size={13} /> {showText ? 'Show diagram' : 'Flip to statutory text'}
              </button>
              <BookmarkButton
                entry={{
                  key: `diagram:${crime.id}`,
                  kind: 'diagram',
                  crimeId: crime.id,
                  article: crime.article,
                  crimeName: crime.name,
                  label: `Diagram — ${crime.article} ${crime.name}`,
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <Legend />
          </div>

          {showText ? (
            <div style={{ marginTop: 14 }}>
              <div className="eyebrow">Exact statutory provision</div>
              <p
                style={{
                  fontFamily: 'var(--serif)',
                  fontSize: 13.4,
                  lineHeight: 1.62,
                  background: 'var(--bg-sunken)',
                  borderLeft: '3px solid var(--blue)',
                  padding: '11px 14px',
                  borderRadius: '0 9px 9px 0',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {crime.statutoryDefinition}
              </p>
              <div className="eyebrow" style={{ marginTop: 12 }}>
                Jurisprudential formulations recorded in the sources
              </div>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13, lineHeight: 1.7 }}>
                {(crime.jurisprudence.length ? crime.jurisprudence : ['No case names extracted for this article.']).map(
                  (j, i) => (
                    <li key={i}>{j}</li>
                  ),
                )}
              </ul>
              <div className="note orange" style={{ marginTop: 12 }}>
                Where the jurisprudential statement of the elements differs in wording from the statutory text, both
                formulations are preserved. The statutory text controls the wording; the jurisprudence controls the
                application.
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 14 }}>
              <div className="flow">
                <div className="flow-node crime">
                  CRIME · {crime.article} — {crime.name}
                  <div style={{ fontSize: 11, fontWeight: 400, opacity: 0.85, marginTop: 2 }}>
                    {crime.titleName} · {crime.classification}
                  </div>
                </div>
                <div className="flow-arrow" />
                <div className="row wrap" style={{ gap: 6, marginBottom: 6, maxWidth: '100%' }}>
                  {crime.modes.map((_m, i) => (
                    <button
                      key={i}
                      className="chip"
                      style={
                        i === modeIdx
                          ? { background: 'var(--purple)', borderColor: 'var(--purple)', color: '#fff' }
                          : undefined
                      }
                      onClick={() => {
                        setModeIdx(i);
                        setSelectedElement(null);
                      }}
                    >
                      Mode {i + 1}
                    </button>
                  ))}
                  {crime.modes.length > 1 ? (
                    <button
                      className={`chip ${compareMode !== null ? 'active' : ''}`}
                      onClick={() => setCompareMode(compareMode === null ? (modeIdx === 0 ? 1 : 0) : null)}
                    >
                      <Network size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                      {compareMode === null ? 'Compare modes' : 'Stop comparing'}
                    </button>
                  ) : null}
                </div>

                <div className="flow-node mode">
                  PUNISHABLE ACT / MODE {modeIdx + 1} · {mode?.modeTitle}
                  {mode?.mnemonic ? (
                    <div style={{ fontSize: 11, fontWeight: 400, marginTop: 3 }}>Mnemonic: {mode.mnemonic}</div>
                  ) : null}
                </div>
                <div className="flow-arrow" />
                <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
                  <div style={{ flex: 1 }}>
                    <div className="flow-node element" style={{ marginBottom: 6 }}>
                      <strong>REQUIRED ELEMENTS (ALL must concur)</strong>
                    </div>
                    {(mode?.elements ?? []).map((el, i) => (
                      <div key={i} style={{ marginBottom: 6 }}>
                        <div
                          className="flow-node element clickable"
                          onClick={() => setSelectedElement(selectedElement === i ? null : i)}
                        >
                          <div style={{ fontWeight: 600 }}>
                            {i + 1}. {elementText(el.exactWording)}
                          </div>
                          {selectedElement === i ? (
                            <div style={{ marginTop: 7, fontWeight: 400, fontSize: 12.3, lineHeight: 1.55 }}>
                              <div style={{ marginBottom: 4 }}>
                                <strong>Meaning:</strong> {el.meaning}
                              </div>
                              <div style={{ marginBottom: 4 }}>
                                <strong>Prove:</strong> {el.whatMustBeProven}
                              </div>
                              <div style={{ marginBottom: 4, color: 'var(--green)' }}>
                                <strong>✓ Satisfied by:</strong> {el.satisfyingFacts}
                              </div>
                              <div style={{ marginBottom: 4, color: 'var(--red)' }}>
                                <strong>✗ Not satisfied by:</strong> {el.insufficientFacts}
                              </div>
                              <div style={{ marginBottom: 4, color: 'var(--orange)' }}>
                                <strong>⚠ Misconception:</strong> {el.commonMisconception}
                              </div>
                              <div style={{ marginBottom: 4, color: 'var(--orange)' }}>
                                <strong>Exception:</strong> {el.exceptionOrQualification}
                              </div>
                              <div style={{ color: 'var(--blue)' }}>
                                <strong>
                                  <KeyRound size={11} style={{ verticalAlign: -1 }} /> Memory aid:
                                </strong>{' '}
                                {el.memoryAid}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>

                  {compareMode !== null && crime.modes[compareMode] ? (
                    <div style={{ flex: 1 }}>
                      <div className="flow-node mode" style={{ marginBottom: 6 }}>
                        <strong>COMPARED MODE {compareMode + 1}</strong> · {crime.modes[compareMode].modeTitle}
                      </div>
                      {crime.modes[compareMode].elements.map((el, i) => {
                        const common = mode?.elements.some((e) => e.exactWording === el.exactWording);
                        return (
                          <div
                            key={i}
                            className={`flow-node ${common ? 'element' : 'qual'}`}
                            style={{ marginBottom: 6 }}
                          >
                            {common ? 'COMMON · ' : 'MODE-EXCLUSIVE · '}
                            {elementText(el.exactWording)}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                <div className="flow-arrow" />
                <div className="flow-node qual">
                  QUALIFYING / AGGRAVATING / PENALTY-ONLY MATTERS · these are NOT elements
                  <div style={{ fontSize: 11.5, fontWeight: 400, marginTop: 3 }}>
                    Relationship, abuse of superior strength, public office, value of the property, and similar matters
                    change the designation or the penalty. They must be alleged and proved separately, and must never be
                    listed as elements of the offense.
                  </div>
                </div>
                <div className="flow-arrow" />
                <div className="flow-node result">
                  LEGAL RESULT · {crime.classification}
                  <div style={{ fontSize: 11.5, fontWeight: 400, marginTop: 3 }}>
                    {crime.stages?.attemptedPossible === false && crime.stages?.frustratedPossible === false
                      ? 'Consummated only — no attempted or frustrated stage under the sources.'
                      : `Attempted: ${crime.stages?.attemptedPossible ? 'legally possible' : 'not possible'} · Frustrated: ${
                          crime.stages?.frustratedPossible ? 'legally possible' : 'not possible'
                        }`}
                  </div>
                </div>
              </div>

              <div className="note red" style={{ marginTop: 14 }}>
                <strong>Missing an element?</strong> If any single required element above is absent, the felony is not
                consummated. The legal consequence shifts to an attempt, to a lesser offense, or to no offense at all —
                see the Stages of Execution deck and the Distinction Engine for the verified alternatives.
              </div>

              {relatedCrimes.length ? (
                <div style={{ marginTop: 14 }}>
                  <div className="eyebrow">Related crimes to compare</div>
                  <div className="row wrap" style={{ gap: 6 }}>
                    {relatedCrimes.map((r) => (
                      <button
                        key={r.id}
                        className="chip"
                        onClick={() => {
                          setCrimeId(r.id);
                          setModeIdx(0);
                          setSelectedElement(null);
                        }}
                      >
                        {r.article} — {r.name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div style={{ marginTop: 14 }}>
                <TagPicker
                  entry={{ key: `diagram:${crime.id}`, label: `Diagram — ${crime.article} ${crime.name}`, crimeId: crime.id }}
                />
              </div>
            </div>
          )}
        </div>
      </DeckShell>
    </div>
  );
}

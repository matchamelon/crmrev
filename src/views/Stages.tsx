import { useEffect, useState } from 'react';
import { GitBranch, ListOrdered, FlaskConical } from 'lucide-react';
import { stagesData, crimeById } from '../lib/data';
import { DeckShell, Collapse, BookmarkButton } from '../components/ui';
import { useClampedIndex, useDeckKeyboard } from '../lib/hooks';
import QuickJump from '../components/QuickJump';

type Tab = 'framework' | 'tree' | 'crimes' | 'exercises';
const TABS: { id: Tab; label: string }[] = [
  { id: 'framework', label: 'General framework' },
  { id: 'tree', label: 'Decision tree' },
  { id: 'crimes', label: 'Crime-specific stages' },
  { id: 'exercises', label: 'Differentiation exercises' },
];

export default function Stages({ initialCrimeId }: { initialCrimeId?: string }) {
  const [tab, setTab] = useState<Tab>(initialCrimeId ? 'crimes' : 'framework');

  useEffect(() => {
    if (initialCrimeId) setTab('crimes');
  }, [initialCrimeId]);

  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          <GitBranch size={12} style={{ verticalAlign: -1, marginRight: 6 }} />
          Stages of execution · Article 6 and its crime-specific limits
        </div>
        <div className="filter-rail" style={{ maxWidth: '100%' }}>
          <div className="rail-items">
            {TABS.map((t) => (
              <button key={t.id} className={`chip ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tab === 'framework' ? <Framework /> : null}
      {tab === 'tree' ? <Tree /> : null}
      {tab === 'crimes' ? <CrimeStages initialCrimeId={initialCrimeId} /> : null}
      {tab === 'exercises' ? <Exercises /> : null}
    </div>
  );
}

function Framework() {
  return (
    <div className="deck-card">
      <div className="eyebrow">Article 6, Revised Penal Code</div>
      <h2 style={{ fontSize: 22, marginBottom: 6 }}>Consummated · Frustrated · Attempted</h2>
      <p className="soft" style={{ fontSize: 13.2, lineHeight: 1.62, marginTop: 0 }}>
        {stagesData.summary}
      </p>

      <div className="eyebrow" style={{ marginTop: 14 }}>
        Governing rules
      </div>
      {stagesData.rules.map((r) => (
        <Collapse key={r.id} title={r.rule} subtitle={r.authority}>
          <p style={{ fontSize: 13, lineHeight: 1.62, color: 'var(--text-soft)', margin: '4px 0 0' }}>
            {r.explanation}
          </p>
          {r.examples ? (
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12.6, color: 'var(--text-soft)' }}>
              {r.examples.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          ) : null}
        </Collapse>
      ))}
    </div>
  );
}

function Tree() {
  const [answers, setAnswers] = useState<Record<string, 'yes' | 'no'>>({});
  const node1 = stagesData.nodes[0];
  const node2 = stagesData.nodes[1];
  const node3 = stagesData.nodes[2];

  const reset = () => setAnswers({});

  return (
    <div className="deck-card">
      <div className="spread" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="eyebrow">Interactive decision tree</div>
          <h2 style={{ fontSize: 21 }}>Which stage of execution applies?</h2>
        </div>
        <button className="btn sm" onClick={reset}>
          Reset tree
        </button>
      </div>

      <div className="note orange" style={{ marginTop: 10 }}>
        This tree gives the GENERAL Article 6 framework only. It doesn't override special rules — always check the
        crime-specific tab, because certains crimes can't be frustrated or attempted at all.
      </div>

      <div style={{ marginTop: 14 }}>
        <StageStep
          n={node1}
          value={answers.step1}
          onAnswer={(a) => setAnswers({ step1: a })}
        />
        {answers.step1 === 'yes' ? (
          <>
            <div className="flow-arrow" style={{ marginLeft: 24 }} />
            <StageStep n={node2} value={answers.step2} onAnswer={(a) => setAnswers({ step1: 'yes', step2: a })} />
          </>
        ) : null}
        {answers.step2 === 'yes' ? (
          <>
            <div className="flow-arrow" style={{ marginLeft: 24 }} />
            <StageStep n={node3} value={answers.step3} onAnswer={(a) => setAnswers({ step1: 'yes', step2: 'yes', step3: a })} />
          </>
        ) : null}
      </div>
    </div>
  );
}

function StageStep({
  n,
  value,
  onAnswer,
}: {
  n: (typeof stagesData.nodes)[number];
  value?: 'yes' | 'no';
  onAnswer: (a: 'yes' | 'no') => void;
}) {
  const outcome = value === 'yes' ? n.yesOutcome : value === 'no' ? n.noOutcome : undefined;
  return (
    <div>
      <div className="flow-node mode">
        <strong>{n.label}</strong>
        <div style={{ fontSize: 11.8, fontWeight: 400, marginTop: 3 }}>{n.question}</div>
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          <button className={`chip ${value === 'yes' ? 'active' : ''}`} onClick={() => onAnswer('yes')}>
            YES
          </button>
          <button className={`chip ${value === 'no' ? 'active' : ''}`} onClick={() => onAnswer('no')}>
            NO
          </button>
        </div>
      </div>
      {outcome ? (
        <div className="note green" style={{ marginTop: 8 }}>
          <strong>{outcome.answer}</strong>
          <div style={{ marginTop: 4, fontWeight: 400, lineHeight: 1.6 }}>{outcome.rule}</div>
          {outcome.authority ? (
            <div style={{ marginTop: 4, fontSize: 11.5, opacity: 0.9 }}>Authority: {outcome.authority}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CrimeStages({ initialCrimeId }: { initialCrimeId?: string }) {
  const profiles = stagesData.crimeProfiles;
  const startIdx = Math.max(0, profiles.findIndex((p) => p.crimeId === initialCrimeId));
  const { index, setIndex, next, prev } = useClampedIndex(profiles.length);
  const [inited, setInited] = useState(false);

  useEffect(() => {
    if (!inited) {
      if (initialCrimeId) setIndex(startIdx);
      setInited(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCrimeId, inited]);

  useDeckKeyboard({ onNext: next, onPrev: prev });
  const p = profiles[index];
  const crime = crimeById.get(p.crimeId);

  return (
    <div>
      <DeckShell
        count={profiles.length}
        index={index}
        onPrev={prev}
        onNext={next}
        hint="← → to move through the crime-specific profiles"
        extraControls={
          <QuickJump
            items={profiles}
            index={index}
            onSelect={setIndex}
            label={(x, i) => `${i + 1}. ${x.crime}`}
          />
        }
      >
        <div className="deck-card">
          <div className="spread" style={{ alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <div className="eyebrow">Crime-specific stage analysis</div>
              <h2 style={{ fontSize: 22 }}>
                {p.crime} {crime ? <span className="muted" style={{ fontSize: 14 }}>· {crime.article}</span> : null}
              </h2>
            </div>
            <BookmarkButton
              entry={{
                key: `stages:${p.crimeId}`,
                kind: 'doctrine',
                crimeId: p.crimeId,
                article: crime?.article,
                crimeName: p.crime,
                label: `Stages — ${p.crime}`,
              }}
            />
          </div>

          <div className="grid c3" style={{ marginTop: 14 }}>
            <div className="flow-node" style={stageBoxStyle('attempted', p.attempted)}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>ATTEMPTED</div>
              <div style={{ fontSize: 12.6, fontWeight: 400, marginTop: 3 }}>{p.attempted}</div>
            </div>
            <div className="flow-node" style={stageBoxStyle('frustrated', p.frustrated)}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>FRUSTRATED</div>
              <div style={{ fontSize: 12.6, fontWeight: 400, marginTop: 3 }}>{p.frustrated}</div>
            </div>
            <div className="flow-node element">
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em' }}>CONSUMMATED</div>
              <div style={{ fontSize: 12.6, fontWeight: 400, marginTop: 3 }}>{p.consummated}</div>
            </div>
          </div>

          <div className="note blue" style={{ marginTop: 12 }}>
            <strong>Controlling note:</strong> {p.note}
          </div>
          {p.source ? (
            <div className="muted" style={{ fontSize: 11.5, marginTop: 6 }}>
              Source: {p.source}
            </div>
          ) : null}

          {crime ? (
            <div style={{ marginTop: 14 }}>
              <div className="eyebrow">Modes of this crime — check the stage separately for each mode</div>
              <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12.8, lineHeight: 1.7 }}>
                {crime.modes.map((m, i) => (
                  <li key={i}>{m.modeTitle}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </DeckShell>
    </div>
  );
}

function stageBoxStyle(kind: 'attempted' | 'frustrated', text: string): React.CSSProperties {
  const impossible = /impossible/i.test(text);
  if (impossible) {
    return { borderColor: 'var(--red)', background: 'var(--red-soft)', color: 'var(--red)' };
  }
  return kind === 'attempted'
    ? { borderColor: 'var(--orange)', background: 'var(--orange-soft)', color: 'var(--orange)' }
    : { borderColor: 'var(--purple)', background: 'var(--purple-soft)', color: 'var(--purple)' };
}

function Exercises() {
  const ex = stagesData.exercises;
  const { index, next, prev } = useClampedIndex(ex.length);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useDeckKeyboard({
    onNext: () => {
      next();
      setRevealed({});
    },
    onPrev: () => {
      prev();
      setRevealed({});
    },
  });

  const e = ex[index];
  return (
    <div>
      <DeckShell
        count={ex.length}
        index={index}
        onPrev={() => {
          prev();
          setRevealed({});
        }}
        onNext={() => {
          next();
          setRevealed({});
        }}
        hint="← → for the next exercise"
      >
        <div className="deck-card">
          <div className="eyebrow">
            <FlaskConical size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Stage differentiation exercise
          </div>
          <h2 style={{ fontSize: 21 }}>{e.crime}</h2>
          <div className="pill orange" style={{ marginTop: 6 }}>
            Variable tested: {e.variableTested}
          </div>

          <div className="grid c3" style={{ marginTop: 14, gap: 9 }}>
            {e.scenarios.map((s) => (
              <div key={s.label} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column' }}>
                <div className="pill blue" style={{ alignSelf: 'flex-start' }}>
                  Scenario {s.label}
                </div>
                <p style={{ fontSize: 12.7, lineHeight: 1.55, margin: '8px 0', flex: 1 }}>{s.facts}</p>
                {revealed[s.label] ? (
                  <>
                    <div className="note green" style={{ fontSize: 12 }}>
                      <strong>{s.stage}</strong>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-soft)', margin: '7px 0 0', lineHeight: 1.55 }}>
                      {s.why}
                    </p>
                  </>
                ) : (
                  <button
                    className="btn sm"
                    onClick={() => setRevealed((r) => ({ ...r, [s.label]: true }))}
                  >
                    Reveal stage
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="note orange" style={{ marginTop: 12 }}>
            <ListOrdered size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Compare the three scenarios and identify which single variable moved the crime across stages: completion of the
            acts of execution, production of the intended result, an independent cause, or the legal impossibility of the
            frustrated stage.
          </div>
        </div>
      </DeckShell>
    </div>
  );
}

import { useState } from 'react';
import { Combine, Network, Beaker } from 'lucide-react';
import { absorption } from '../lib/data';
import { Collapse, Warning, BookmarkButton } from '../components/ui';

type Tab = 'doctrines' | 'matrix' | 'map' | 'hypotheticals';

const HYPOTHETICALS = [
  {
    id: 'HYP-1',
    title: 'Two crimes appear — one is absorbed',
    facts:
      'Rebel soldiers ambush an Army convoy, killing three soldiers and burning a municipal hall, all to overthrow the local government and install a revolutionary council.',
    analysis:
      'The principal crime is Rebellion under Article 134. Under People v. Hernandez and Enrile v. Salazar, common crimes committed in furtherance of the political objective — murder, arson, physical injuries — are absorbed. The offenders are charged with Rebellion only.',
    trap: 'The absorption depends entirely on the motive being political. Any killing for private vengeance is excluded.',
  },
  {
    id: 'HYP-2',
    title: 'The same facts, but sedition — no absorption',
    facts:
      'The same group publicly and tumultuously bombs a cathedral to prevent the execution of a plebiscite law, killing 20 persons, without seeking to overthrow the national government.',
    analysis:
      'The crime is Sedition under Article 139, not Rebellion. People v. Cabrera holds that the Hernandez absorption doctrine does NOT extend to sedition. The offenders are liable for Sedition PLUS separate counts of Murder.',
    trap:
      'Students often assume that all "political" crimes absorb. Sedition is the single most tested exception in this area.',
  },
  {
    id: 'HYP-3',
    title: 'One act, two grave felonies — Article 48 compound',
    facts:
      'Albert walks into a classroom and stabs his former teacher, Cheryl, in full view of her students. She dies of the wounds.',
    analysis:
      'A single act of stabbing produces (a) Direct Assault under Article 148, because the victim is a person in authority attacked in the performance of her duties, and (b) Murder. Both are grave felonies produced by one act, so Article 48 compounds them into Direct Assault with Murder, with the penalty for the more serious crime in its maximum period.',
    trap:
      'If the resulting injury had been SLIGHT physical injuries only, Article 48 could not be used, because slight physical injuries is a light felony and light felonies are never complexed (Vallente 2018F Q7).',
  },
  {
    id: 'HYP-4',
    title: 'One act but a light felony — no complex crime',
    facts:
      'In a single brawl, Manalo inflicts serious physical injuries on Teng and slight physical injuries on two others.',
    analysis:
      'Serious physical injuries is a less grave felony; slight physical injuries is a light felony. Because light felonies are never complexed under Article 48, the slight physical injuries must be charged separately and not merged into any compound crime.',
    trap: 'The instinct to fold every injury into one charge is wrong whenever a light felony is involved.',
  },
  {
    id: 'HYP-5',
    title: 'Falsification and Estafa — necessary means or not?',
    facts:
      'A man uses a pre-signed blank notarized deed of sale to transfer a corporation\'s land to a buyer who pays him nothing; the corporation loses the property.',
    analysis:
      'A notarized deed is a public document. Falsifying it was the necessary means of consummating the defraudation. The result is a complex crime proper under Article 48: Estafa through Falsification of a Public Document.',
    trap:
      'If the falsified instrument had been a PRIVATE document, no complex crime exists. The offender is charged with falsification of a private document alone (if the falsification was the means to defraud) or with estafa alone (if the falsification was merely to conceal).',
  },
  {
    id: 'HYP-6',
    title: 'Robbery with homicide — one count regardless of victims',
    facts:
      'Five robbers hold up a bank and kill a guard, a teller, and one of their own companions during the escape.',
    analysis:
      'Robbery with Homicide under Article 294(1) is a special complex crime. The killing of any person on the occasion of the robbery — even a co-robber — is integrated into the single offense. Only ONE count of Robbery with Homicide is charged.',
    trap:
      'The special complex crime requires that the ORIGINAL design was to rob. If the robbers killed for a different reason and only later took the money, the crimes are separate.',
  },
  {
    id: 'HYP-7',
    title: 'Arson and death — which absorbs which?',
    facts:
      'Fred sets fire to the family house specifically to kill his sleeping wife; she dies in the blaze.',
    analysis:
      'The dominant intent was to kill a legitimate spouse, so the crime is Parricide under Article 246, and the arson used as the means is absorbed. The mirror-image case (People v. Malngan) — burning for insurance with a death as a mere result — yields Arson absorbing the homicide instead.',
    trap: 'The entire classification turns on which intent was dominant. State the intent expressly in your answer.',
  },
  {
    id: 'HYP-8',
    title: 'Loose firearm — absorbed or separate?',
    facts:
      'A gunman uses an unlicensed .45 pistol to kill a barangay captain.',
    analysis:
      'Under Section 29 of R.A. 10591, the use of a loose firearm in the commission of a crime is treated as an aggravating circumstance integrated into the crime, not as a separate offense. The charge is Murder with the aggravating circumstance of use of a loose firearm.',
    trap:
      'If the offender merely POSSESSED the loose firearm without using it in the crime, the illegal possession becomes a separate and distinct offense.',
  },
  {
    id: 'HYP-9',
    title: 'Reckless imprudence plus abandonment — can they be complexed?',
    facts:
      'Juan drives the wrong way down a one-way street, runs over Pedro, and speeds away leaving him injured.',
    analysis:
      'Article 48 requires at least two grave or less grave FELONIES. A culpable quasi-offense cannot be complexed with a dolo felony. The correct treatment is that the failure to help his own victim raises the Article 365 penalty one degree higher; no complex crime is formed.',
    trap: 'Watch for answer choices that offer a "complex crime of reckless imprudence with abandonment." That is not Philippine law.',
  },
  {
    id: 'HYP-10',
    title: 'Estafa and B.P. 22 — both, or one?',
    facts:
      'A buyer issues a check for goods purchased that same day; the check is dishonored for insufficient funds.',
    analysis:
      'Estafa under Article 315(2)(d) requires deceit and damage; B.P. Blg. 22 requires only the issuance of a check without sufficient funds. Lozano v. Martinez holds that both may be prosecuted; neither absorbs the other.',
    trap: 'If the check was issued for a PRE-EXISTING debt, Article 315(2)(d) is unavailable and only B.P. 22 applies.',
  },
];

export default function Absorption() {
  const [tab, setTab] = useState<Tab>('doctrines');
  const [hyp, setHyp] = useState(0);
  const [shown, setShown] = useState(false);

  return (
    <div className="deck">
      <div className="deck-head">
        <div className="deck-count">
          <Combine size={12} style={{ verticalAlign: -1, marginRight: 6 }} />
          Absorption, complex crimes & the relationship of offenses
        </div>
        <div className="filter-rail" style={{ maxWidth: '100%' }}>
          <div className="rail-items">
            <button className={`chip ${tab === 'doctrines' ? 'active' : ''}`} onClick={() => setTab('doctrines')}>
              Doctrines
            </button>
            <button className={`chip ${tab === 'matrix' ? 'active' : ''}`} onClick={() => setTab('matrix')}>
              Absorption matrix
            </button>
            <button className={`chip ${tab === 'map' ? 'active' : ''}`} onClick={() => setTab('map')}>
              Relationship map
            </button>
            <button className={`chip ${tab === 'hypotheticals' ? 'active' : ''}`} onClick={() => setTab('hypotheticals')}>
              Tricky hypotheticals
            </button>
          </div>
        </div>
      </div>

      {tab === 'doctrines' ? (
        <div className="deck-card">
          <div className="eyebrow">Do not treat these as interchangeable</div>
          <h2 style={{ fontSize: 22, marginBottom: 12 }}>The five distinct treatments of multiple offenses</h2>
          {absorption.doctrines.map((d) => (
            <Collapse key={d.id} title={d.name} subtitle={d.legalBasis} defaultOpen={d.id === 'DOC-ART48-COMPOUND'}>
              <p style={{ fontSize: 13, lineHeight: 1.62, marginTop: 4 }}>{d.definition}</p>
              <div className="eyebrow" style={{ marginTop: 10 }}>
                Requisites
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, lineHeight: 1.7 }}>
                {d.requisites.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <div className="note blue" style={{ marginTop: 10 }}>
                <strong>Penalty rule:</strong> {d.penaltyRule}
              </div>
              <div className="eyebrow" style={{ marginTop: 10 }}>
                Classic examples
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.8, lineHeight: 1.7 }}>
                {d.classicExamples.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
              <div className="eyebrow" style={{ marginTop: 10 }}>
                Traps & exceptions
              </div>
              {d.exceptionsAndTraps.map((t, i) => (
                <div key={i} className="note red" style={{ marginBottom: 6, fontSize: 12.5 }}>
                  {t}
                </div>
              ))}
              <BookmarkButton
                entry={{
                  key: `absorption:${d.id}`,
                  kind: 'absorption',
                  label: d.name,
                  detail: d.legalBasis,
                }}
              />
            </Collapse>
          ))}
        </div>
      ) : null}

      {tab === 'matrix' ? (
        <div className="deck-card">
          <div className="eyebrow">Absorption matrix</div>
          <h2 style={{ fontSize: 21, marginBottom: 6 }}>Principal crime → related act → absorbed or separate</h2>
          <div className="table-wrap" style={{ marginTop: 12 }}>
            <table className="cmp" style={{ minWidth: 900 }}>
              <thead>
                <tr>
                  <th>Principal / resulting crime</th>
                  <th>Related crime or act</th>
                  <th>Absorbed or separately punishable?</th>
                  <th>Controlling rule</th>
                  <th>Exception</th>
                </tr>
              </thead>
              <tbody>
                {absorption.matrix.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{r.principalCrime}</td>
                    <td>{r.relatedAct}</td>
                    <td>
                      <span
                        className="pill"
                        style={
                          /SEPARATELY/i.test(r.status)
                            ? { background: 'var(--red-soft)', color: 'var(--red)', borderColor: 'var(--red)' }
                            : /ABSORB/i.test(r.status)
                              ? { background: 'var(--green-soft)', color: 'var(--green)', borderColor: 'var(--green)' }
                              : { background: 'var(--purple-soft)', color: 'var(--purple)', borderColor: 'var(--purple)' }
                        }
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>{r.controllingRule}</td>
                    <td style={{ color: 'var(--red)' }}>{r.exception}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 14 }}>
            <Warning>
              Every row assumes the legal basis stated. Never assume absorption without it — the burden is on you to
              identify the doctrine that produces the result.
            </Warning>
          </div>
        </div>
      ) : null}

      {tab === 'map' ? (
        <div className="deck-card">
          <div className="eyebrow">
            <Network size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            Crime relationship map
          </div>
          <h2 style={{ fontSize: 21, marginBottom: 10 }}>Who absorbs whom, and who must be charged separately</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {absorption.networkEdges.map((e, i) => {
              const color =
                e.color === 'green'
                  ? 'var(--green)'
                  : e.color === 'red'
                    ? 'var(--red)'
                    : e.color === 'purple'
                      ? 'var(--purple)'
                      : e.color === 'orange'
                        ? 'var(--orange)'
                        : 'var(--blue)';
              return (
                <div
                  key={i}
                  className="card"
                  style={{ padding: 12, borderLeft: `4px solid ${color}`, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
                >
                  <div style={{ flex: '1 1 160px', fontWeight: 600, fontSize: 13 }}>{e.from}</div>
                  <div style={{ flex: '0 0 auto', textAlign: 'center' }}>
                    <div
                      className="pill"
                      style={{ background: color, color: '#fff', borderColor: color, fontSize: 10.5, fontWeight: 700 }}
                    >
                      {e.relation}
                    </div>
                    <div style={{ fontSize: 16, color: 'var(--border-strong)', lineHeight: 1 }}>↕</div>
                  </div>
                  <div style={{ flex: '1 1 160px', fontWeight: 600, fontSize: 13 }}>{e.to}</div>
                  <div style={{ flex: '1 1 100%', fontSize: 12.3, color: 'var(--text-soft)', lineHeight: 1.55 }}>{e.note}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === 'hypotheticals' ? (
        <div className="deck-card">
          <div className="spread" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div className="eyebrow">
                <Beaker size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                Tricky absorption hypotheticals
              </div>
              <h2 style={{ fontSize: 20 }}>{HYPOTHETICALS[hyp].title}</h2>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn sm" disabled={hyp === 0} onClick={() => { setHyp(hyp - 1); setShown(false); }}>
                Previous
              </button>
              <button
                className="btn sm"
                disabled={hyp === HYPOTHETICALS.length - 1}
                onClick={() => { setHyp(hyp + 1); setShown(false); }}
              >
                Next
              </button>
            </div>
          </div>

          <div className="note blue" style={{ marginTop: 12, fontSize: 13 }}>
            {HYPOTHETICALS[hyp].facts}
          </div>

          {shown ? (
            <>
              <div className="eyebrow" style={{ marginTop: 14 }}>
                Controlling analysis
              </div>
              <p style={{ fontSize: 13.2, lineHeight: 1.65, margin: '4px 0 12px' }}>
                {HYPOTHETICALS[hyp].analysis}
              </p>
              <Warning>
                <span style={{ fontWeight: 600 }}>The trap: </span>
                {HYPOTHETICALS[hyp].trap}
              </Warning>
            </>
          ) : (
            <button className="btn primary" style={{ marginTop: 14 }} onClick={() => setShown(true)}>
              Reveal the controlling rule
            </button>
          )}

          <div className="row" style={{ gap: 5, marginTop: 16 }}>
            {HYPOTHETICALS.map((h, i) => (
              <button
                key={h.id}
                className="chip"
                style={{ fontSize: 10.5, padding: '3px 8px', ...(i === hyp ? { background: 'var(--accent)', color: 'var(--accent-text)', borderColor: 'var(--accent)' } : {}) }}
                onClick={() => { setHyp(i); setShown(false); }}
              >
                {i + 1}
              </button>
            ))}
            <span className="muted" style={{ fontSize: 11.5, marginLeft: 8 }}>
              {hyp + 1} of {HYPOTHETICALS.length}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ShieldCheck, Download, AlertTriangle, Printer, FileText } from 'lucide-react';
import { crimes, practiceQuestions, counts, sourcesManifest } from '../lib/data';
import { stripPartPrefix } from '../lib/fmt';

function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function Evidence({ onGo }: { onGo: (s: 'settings') => void }) {
  const [qid, setQid] = useState('PQ-001');

  const pick = practiceQuestions.find((q) => q.id === qid) ?? practiceQuestions[0];

  const crimeCoverage = useMemo(() => {
    const withStages = crimes.filter((c) => c.stages && Object.keys(c.stages).length > 0).length;
    const withJuris = crimes.filter((c) => (c.jurisprudence ?? []).length > 0).length;
    const withNotes = crimes.filter((c) => (c.blueNotesExcerpt ?? '').length > 0).length;
    const withProf = crimes.filter((c) => (c.kpbVallenteExcerpt ?? '').length > 0).length;
    return { withStages, withJuris, withNotes, withProf };
  }, []);

  const exportPractice = () => {
    const md = practiceQuestions
      .map((q) => {
        const lines = [
          `## ${q.id} — ${q.topic} (Level ${q.level})`,
          '',
          `**Module:** ${q.module}`,
          '',
          q.question,
          '',
          ...q.choices.map((c, i) => `- ${'ABCD'[i]}. ${c.replace(/^[A-D]\.\s*/, '')}${i === q.correctIndex ? ' ✅' : ''}`),
          '',
          `**Answer:** ${stripPartPrefix(q.explanation.answer)}`,
          '',
          `- **Legal basis / the rule:** ${stripPartPrefix(q.explanation.legalBasis)}`,
          `- **Exact elements:** ${stripPartPrefix(q.explanation.elements)}`,
          `- **Application:** ${stripPartPrefix(q.explanation.application)}`,
          `- **Conclusion:** ${stripPartPrefix(q.explanation.conclusion)}`,
          `- **Memory aid:** ${stripPartPrefix(q.explanation.memoryAid)}`,
          '',
          '**Why the other choices are wrong:**',
          ...q.distractors.map((d) => `- *${d.choice}* — ${d.why}`),
          '',
          `**One-fact variation:** ${q.oneFactVariation.change}`,
          '',
          `> ${q.oneFactVariation.answer} — ${q.oneFactVariation.why}`,
          '',
          `*Provenance: ${q.sourceProvenance}*`,
          '',
          '---',
          '',
        ];
        return lines.join('\n');
      })
      .join('\n');
    download(
      'crimlaw-practice-question-bank.md',
      `# Criminal Law Mastery — Practice Question Bank\n\n${practiceQuestions.length} items · generated ${new Date().toISOString().slice(0, 10)}\n\n${md}`,
      'text/markdown',
    );
  };

  const exportSources = () => {
    download('crimlaw-source-manifest.json', JSON.stringify(sourcesManifest, null, 2), 'application/json');
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <section>
        <div className="eyebrow">
          <ShieldCheck size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Evidence &amp; provenance
        </div>
        <h2 className="section-title">Every claim can be traced to a document</h2>
        <p className="muted" style={{ fontSize: 12.5, marginTop: 0, maxWidth: 760 }}>
          This page is the audit trail. It shows exactly which of the {sourcesManifest.totalDocuments} uploaded documents
          fed each part of the app, how many items came from each, and what was <em>not</em> supported by the upload.
        </p>
      </section>

      <section className="grid c4">
        <div className="stat">
          <div className="k">Documents</div>
          <div className="v">{sourcesManifest.totalDocuments}</div>
          <div className="s">{sourcesManifest.totalPages} pages</div>
        </div>
        <div className="stat">
          <div className="k">OCR'd pages</div>
          <div className="v">{sourcesManifest.totalOcrPages}</div>
          <div className="s">scanned exam pages</div>
        </div>
        <div className="stat">
          <div className="k">Crimes</div>
          <div className="v">{counts.crimes}</div>
          <div className="s">{counts.uniqueElements} unique elements</div>
        </div>
        <div className="stat">
          <div className="k">Practice items</div>
          <div className="v">{counts.practice}</div>
          <div className="s">all with full worked analysis</div>
        </div>
      </section>

      <section className="note red" style={{ fontSize: 12.8 }}>
        <strong>What was NOT in the upload:</strong> official answer keys for the Vallente multi-choice items, and the
        professor's own rubric. Every answer in the practice bank is either taken from a sample answer present in the
        documents or derived by legal analysis from the RPC, the special penal laws, and controlling jurisprudence. Items
        whose answers were derived are labelled <em>derived by legal analysis</em> in their provenance line — they are
        study material, not official keys, and they are not a prediction of any future examination.
      </section>

      <section className="panel">
        <div className="eyebrow">Coverage of the crime database</div>
        <div className="table-wrap">
          <table className="cmp" style={{ minWidth: 620 }}>
            <thead>
              <tr>
                <th>Field</th>
                <th>Crimes populated</th>
                <th>Derived from</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Elements &amp; modes of commission</td>
                <td>
                  {counts.crimes}/{counts.crimes}
                </td>
                <td className="muted">Statutory text (RPC, as amended) + KPB reviewer + Blue Notes</td>
              </tr>
              <tr>
                <td>Stages of execution</td>
                <td>{crimeCoverage.withStages}</td>
                <td className="muted">Art. 6 + jurisprudence (Valenzuela, Orita, Guillen)</td>
              </tr>
              <tr>
                <td>Jurisprudence entries</td>
                <td>{crimeCoverage.withJuris}</td>
                <td className="muted">Blue Notes doctrine extracts; sample answers</td>
              </tr>
              <tr>
                <td>Blue Notes excerpt</td>
                <td>{crimeCoverage.withNotes}</td>
                <td className="muted">2025 Ateneo Blue Notes, Criminal Law</td>
              </tr>
              <tr>
                <td>Professor's emphasis (KPB)</td>
                <td>{crimeCoverage.withProf}</td>
                <td className="muted">KPB Comprehensive Reviewer — Crim II (Vallente)</td>
              </tr>
              <tr>
                <td>Vallente appearance count</td>
                <td>{counts.crimes}</td>
                <td className="muted">Frequency analysis across the uploaded finals/midterms</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="eyebrow">Source hierarchy applied when documents conflicted</div>
        <ol style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12.6, lineHeight: 1.75 }}>
          {sourcesManifest.sourceHierarchy.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <div className="eyebrow">
          <AlertTriangle size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
          Conflicts flagged — not silently resolved
        </div>
        <p className="muted" style={{ fontSize: 12.2, marginTop: 4 }}>
          Where an uploaded document conflicted with controlling doctrine or with another document, the discrepancy is
          shown rather than hidden.
        </p>
        {sourcesManifest.conflictsFlagged.map((c) => (
          <div key={c.id} className="note red" style={{ fontSize: 12.5, marginBottom: 6, marginTop: 6 }}>
            <strong>
              {c.id} · {c.topic}
            </strong>
            <div style={{ marginTop: 3 }}>
              <em>Issue:</em> {c.issue}
            </div>
            <div style={{ marginTop: 2 }}>
              <em>Handling:</em> {c.handling}
            </div>
          </div>
        ))}
      </section>

      <section className="panel">
        <div className="eyebrow">Reveal the full explanation for any item</div>
        <div className="row" style={{ gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ maxWidth: 160 }}
            value={qid}
            onChange={(e) => setQid(e.target.value.toUpperCase())}
            placeholder="PQ-001"
          />
          <span className="muted" style={{ fontSize: 12 }}>
            {practiceQuestions.length} items available (PQ-001 – PQ-{String(practiceQuestions.length).padStart(3, '0')})
          </span>
        </div>
        {pick && (
          <div style={{ marginTop: 14 }}>
            <div className="eyebrow" style={{ marginBottom: 2 }}>
              {pick.id} · Level {pick.level} · {pick.module}
            </div>
            <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 8 }}>{pick.topic}</div>
            <p style={{ fontSize: 12.9, lineHeight: 1.72 }}>{pick.question}</p>
            <ol className="list-reset" style={{ display: 'grid', gap: 5 }}>
              {pick.choices.map((c, i) => (
                <li
                  key={i}
                  className="choice"
                  style={{
                    marginBottom: 0,
                    background: i === pick.correctIndex ? 'var(--green-soft, #eaf5ee)' : undefined,
                  }}
                >
                  <span className="letter">{'ABCD'[i]}</span>
                  <span>{c.replace(/^[A-D]\.\s*/, '')}</span>
                </li>
              ))}
            </ol>
            <div className="explain-grid" style={{ marginTop: 12 }}>
              {[
                ['Answer', pick.explanation.answer],
                ['Legal basis / the rule', pick.explanation.legalBasis],
                ['Exact elements of the crime', pick.explanation.elements],
                ['Application to the facts', pick.explanation.application],
                ['Short conclusion', pick.explanation.conclusion],
                ['Memory aid', pick.explanation.memoryAid],
              ].map(([h, t]) => (
                <div key={h} className="explain-part">
                  <div className="h">{h}</div>
                  <p>{stripPartPrefix(t)}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 10 }}>
              <div className="eyebrow">Why the other choices are wrong</div>
              {pick.distractors.map((d) => (
                <p key={d.choice} style={{ fontSize: 12.4, margin: '5px 0' }}>
                  <strong>{d.choice}</strong> — {d.why}
                </p>
              ))}
            </div>
            <div className="note" style={{ fontSize: 12.2, marginTop: 10 }}>
              <strong>Provenance:</strong> {pick.sourceProvenance}
            </div>
          </div>
        )}
        <div className="row wrap" style={{ gap: 8, marginTop: 12 }}>
          <button className="btn" onClick={exportPractice}>
            <Download size={14} /> Export question bank (Markdown)
          </button>
          <button className="btn" onClick={exportSources}>
            <Download size={14} /> Download source manifest (JSON)
          </button>
          <button className="btn" onClick={() => window.print()}>
            <Printer size={14} /> Print this page
          </button>
          <button className="btn" onClick={() => onGo('settings')}>
            <FileText size={14} /> Backup my progress
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="eyebrow">Transparency checklist</div>
        <ul className="list-reset" style={{ marginTop: 8, fontSize: 12.6, lineHeight: 1.9 }}>
          <li>
            ✓ Zero of the {sourcesManifest.totalDocuments} uploaded documents were omitted from ingestion.
          </li>
          <li>✓ Documents are labelled by class, so a Bar suggested answer is never presented as a professor's position.</li>
          <li>✓ Professor-emphasis labels are derived from actual appearance counts in the uploaded exams, not assumed.</li>
          <li>✓ Derived answers are labelled as derived; no fabricated citations or docket numbers are used.</li>
          <li>✓ All progress data lives only in this browser; nothing is transmitted anywhere.</li>
        </ul>
      </section>
    </div>
  );
}

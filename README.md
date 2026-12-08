# Criminal Law Mastery — Vallente, Book II

A self-contained study system for **Criminal Law II (Ateneo Law School, Dean Giovanni F. "Vannie" F. Vallente)**:
RPC Book II (Arts. 114–367), the special penal laws, ISLAW, and Probation.

Built entirely from the 12 uploaded documents. Nothing is scraped, invented, or merged silently.

---

## Run it

```bash
cd crimlaw-mastery
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/
```

Your progress (bookmarks, difficulty tags, question history, flashcard scheduling) is stored **only in this
browser's localStorage**. Nothing is transmitted. Settings → *Back up my progress* exports a JSON file.

---

## What is inside

| | Count | Where it comes from |
|---|---|---|
| Crimes catalogued | **273** | 246 RPC Book II + 27 special penal laws |
| Punishable acts / modes | **420** | Art. 114 (treason) alone has 2 modes; Art. 128 has 3 |
| Element formulations | **1,289** (943 unique) | Statutory text + KPB reviewer + Blue Notes |
| Practice questions | **70** | Each with a 6-part worked analysis + one-fact variation |
| Vallente exam items | **107** | 2016–2025 finals, midterms, samplexes |
| Bar / QuAMTO items | **150** | UST QuAMTO, 1987–2023 |
| Flashcards | **2,667** | Generated from the element database (7 modes) |
| Distinction drills | **10** | One-fact-difference training (detention suite → malversation suite) |

### The 14 sections

1. **Dashboard** — coverage, due cards, highest-yield crimes by actual exam frequency, next actions.
2. **Crime Library** — 273 crimes, each with identification/amendments, exact statutory definition, every mode of
   commission, and per-element: exact wording, meaning, what must be proven, satisfying facts, insufficient facts,
   common misconception, exception/qualification, memory aid.
3. **Elements Explorer** — the 420 modes as a searchable element matrix.
4. **Crime Distinctions** — 10 side-by-side drills with warning banners and one-fact variations.
5. **Stages of Execution** — Art. 6 decision tree, rules R1–R6, 20 crime profiles, 6 exercises.
6. **Absorption & Complex** — rebellion/treason absorption (Hernandez; Enrile v. Salazar), the sedition exception
   (People v. Cabrera), Art. 48 compound vs. complex proper, special complex crimes.
7. **Flashcards** — 2,667 cards, 7 modes, SM-2 scheduling. *Opening a card never marks it mastered* — only your own
   grading does.
8. **Practice Questions** — 70 items across Levels 1–5, *Missed only* + *Shuffle*, one-fact variations.
9. **Professor's Exam Focus** — priority tiers ranked by **evidence** (actual appearance counts), signature patterns,
   past exam items, and the documents-processed audit table.
10. **Bookmarks & Difficult** — your personal difficulty list.
11. **Progress Tracker** — coverage by Title, accuracy by level, most-frequently-missed items.
12. **Evidence & Sources** — the audit trail: every document, what it fed, what was *not* in the upload.
13. **Settings** — theme, font scale, export, clear.
14. **Command palette** (⌘K / Ctrl-K) — jump to any crime, article, or section.

---

## Honesty rules this app follows

- **Official answer keys were not in the upload.** Where an answer is not taken from a sample answer present in the
  documents, it is labelled *derived by legal analysis* in its provenance line.
- **Priority tiers are evidence-based, not predictions.** They are derived from appearance counts across the uploaded
  exams and say so on the page.
- **Conflicts are flagged, not hidden.** Five discrepancies between uploaded samplexes and controlling doctrine are
  shown on the Evidence page with the handling adopted.
- **No fabricated citations.** Case names are used only where the documents or the RPC supply them.

---

## Layout

```
src/
  data/            12 JSON data files (crimes, stages, distinctions, absorption,
                   professor focus, practice A–I, sources manifest)
  lib/data.ts      typed loaders, indexes, counts
  lib/storage.ts   localStorage-backed hooks (bookmarks, SRS, stats, difficulty)
  lib/fmt.ts       element-text helpers (double-number stripping)
  components/      Sidebar, QuickJump, CrimeCard, ui primitives
  views/           14 views
  theme.css        design system + responsive rules
```

## Keyboard

| Key | Action |
|---|---|
| ⌘K / Ctrl-K | Command palette |
| ← → | Previous / next item in deck views |
| Space | Flip flashcard |
| Esc | Close palette / dismiss |

## Source documents (all 12, none omitted)

UST QuAMTO Criminal Law (150 pp) · 2025 Ateneo Blue Notes, Criminal Law (309 pp) · KPB Comprehensive Reviewer Crim II
(Vallente, 247 pp) · Vallente finals 2016, 2017, 2018, graded 2019 (+ margin notes), 2024 (Bautista bluebook) ·
midterms 2017, 2019 samplex · Vallente midterm samplex · HBB 2023–24 · HBB 2024–25 · Master Samplex (78 pp).
879 pages total, 67 of which required OCR.

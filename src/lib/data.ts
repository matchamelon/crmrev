import crimesRaw from '../data/crimesData.json';
import vallenteRaw from '../data/vallenteExamsData.json';
import quamtoRaw from '../data/quamtoData.json';
import distinctionsRaw from '../data/distinctionsData.json';
import absorptionRaw from '../data/absorptionData.json';
import stagesRaw from '../data/stagesData.json';
import focusRaw from '../data/professorFocusData.json';
import manifestRaw from '../data/sourcesManifest.json';
import practiceARaw from '../data/practiceA.json';
import practiceBRaw from '../data/practiceB.json';
import practiceCRaw from '../data/practiceC.json';
import practiceDRaw from '../data/practiceD.json';
import practiceERaw from '../data/practiceE.json';
import practiceFRaw from '../data/practiceF.json';
import practiceGRaw from '../data/practiceG.json';
import practiceHRaw from '../data/practiceH.json';
import practiceIRaw from '../data/practiceI.json';
import type {
  AbsorptionData,
  Crime,
  Distinction,
  Flashcard,
  PracticeQuestion,
  ProfessorFocus,
  QuamtoItem,
  StagesData,
  VallenteItem,
} from '../types';

export const crimes = crimesRaw as unknown as Crime[];
export const vallenteExams = vallenteRaw as unknown as VallenteItem[];
export const quamtoItems = quamtoRaw as unknown as QuamtoItem[];
export const distinctions = distinctionsRaw as unknown as Distinction[];
export const absorption = absorptionRaw as unknown as AbsorptionData;
export const stagesData = stagesRaw as unknown as StagesData;
export const professorFocus = focusRaw as unknown as ProfessorFocus;

export const sourcesManifest = manifestRaw as unknown as {
  generated: string;
  totalDocuments: number;
  totalPages: number;
  totalOcrPages: number;
  ingestionStatus: string;
  sourceHierarchy: string[];
  documents: {
    index: number;
    file: string;
    pages: number;
    ocrPages: number;
    characters: number;
    classification: string;
    title: string;
    usedFor: string;
  }[];
  conflictsFlagged: { id: string; topic: string; issue: string; handling: string }[];
};

export const practiceQuestions = [
  ...(practiceARaw as unknown as PracticeQuestion[]),
  ...(practiceBRaw as unknown as PracticeQuestion[]),
  ...(practiceCRaw as unknown as PracticeQuestion[]),
  ...(practiceDRaw as unknown as PracticeQuestion[]),
  ...(practiceERaw as unknown as PracticeQuestion[]),
  ...(practiceFRaw as unknown as PracticeQuestion[]),
  ...(practiceGRaw as unknown as PracticeQuestion[]),
  ...(practiceHRaw as unknown as PracticeQuestion[]),
  ...(practiceIRaw as unknown as PracticeQuestion[]),
];

export const crimeById = new Map<string, Crime>(crimes.map((c) => [c.id, c]));

export const vallenteById = new Map<string, VallenteItem>(
  vallenteExams.map((v) => [v.id, v]),
);

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
const uniqueElements = new Set<string>();
for (const c of crimes) for (const m of c.modes) for (const e of m.elements) uniqueElements.add(norm(e.exactWording));

const crimesWithElements = crimes.filter((c) => c.modes.length > 0 && c.modes.every((m) => m.elements.length > 0)).length;

export const counts = {
  crimes: crimes.length,
  rpc: crimes.filter((c) => c.lawType.includes('Revised Penal Code')).length,
  spl: crimes.filter((c) => !c.lawType.includes('Revised Penal Code')).length,
  modes: crimes.reduce((s, c) => s + c.modes.length, 0),
  elements: crimes.reduce(
    (s, c) => s + c.modes.reduce((m, mode) => m + mode.elements.length, 0),
    0,
  ),
  uniqueElements: uniqueElements.size,
  crimesWithElements,
  practice: practiceQuestions.length,
  vallente: vallenteExams.length,
  quamto: quamtoItems.length,
  distinctions: distinctions.length,
  get flashcardCount() {
    return flashcards.length;
  },
};

/* --------------------------- Flashcards ---------------------------- */

const STOP = /^(that|which|the|there|this|with|when|such|said|shall|must|have|from|upon|into|where|being)$/i;

function summariseElement(exactWording: string): string {
  const cleaned = exactWording
    .replace(/^\s*\d+[\.\)]\s*/, '')
    .replace(/^\s*\d+[\.\)]\s*/, '')
    .replace(/^(That|THAT)\s+/i, '')
    .replace(/[.;]\s*$/, '')
    .trim();
  return cleaned.length > 0 ? cleaned : exactWording;
}

function buildFlashcards(): Flashcard[] {
  const cards: Flashcard[] = [];

  for (const crime of crimes) {
    if (crime.modes.length === 0) continue;
    const priority = crime.professorPriority;
    const diff = crime.difficulty ?? 3;

    // Crime -> Elements (one card per mode, listing every element of that mode)
    crime.modes.forEach((mode, idx) => {
      if (mode.elements.length === 0) return;
      cards.push({
        id: `FC-ELEM-${crime.id}-${idx}`,
        mode: 'crime-elements',
        front: `What are the exact elements of ${crime.name} (${crime.article})${
          crime.modes.length > 1 ? ` — ${mode.modeTitle}` : ''
        }?`,
        back: mode.elements.map((e) => summariseElement(e.exactWording)),
        legalBasis: `${crime.article} — ${crime.titleCode}, ${crime.titleName}`,
        explanation: mode.mnemonic
          ? `Mnemonic: ${mode.mnemonic}`
          : crime.natureOfOffense,
        distinguishing: crime.modes.length > 1 ? mode.modeTitle : crime.classification,
        memoryAid: mode.elements
          .map((e) => e.memoryAid)
          .filter(Boolean)
          .slice(0, 4)
          .join(' • '),
        crimeId: crime.id,
        article: crime.article,
        crimeName: crime.name,
        titleName: crime.titleName,
        professorPriority: priority,
        difficulty: diff,
      });

      // Punishable Act -> Elements (front is the mode itself)
      cards.push({
        id: `FC-ACT-${crime.id}-${idx}`,
        mode: 'act-elements',
        front: `Under ${crime.article}, what elements must concur when the offense is committed by this particular punishable act: "${mode.modeTitle.replace(/^Punishable Act \d+:\s*/i, '')}"?`,
        back: mode.elements.map((e) => summariseElement(e.exactWording)),
        legalBasis: `${crime.article} — ${mode.modeTitle}`,
        explanation: `This mode is separate from the other modes of ${crime.name}. Its elements are not interchangeable with them.`,
        memoryAid: mode.mnemonic,
        crimeId: crime.id,
        article: crime.article,
        crimeName: crime.name,
        titleName: crime.titleName,
        professorPriority: priority,
        difficulty: diff,
      });

      // Element -> Crime (reverse recall)
      mode.elements.forEach((el, eIdx) => {
        const phrase = summariseElement(el.exactWording);
        if (phrase.length < 18) return;
        cards.push({
          id: `FC-REV-${crime.id}-${idx}-${eIdx}`,
          mode: 'element-crime',
          front: `Which crime has this as one of its elements${crime.modes.length > 1 ? ' (in this mode)' : ''}?\n\n"${phrase}"`,
          back: [`${crime.name} — ${crime.article}`],
          legalBasis: crime.article,
          explanation: el.meaning,
          memoryAid: el.memoryAid,
          crimeId: crime.id,
          article: crime.article,
          crimeName: crime.name,
          titleName: crime.titleName,
          professorPriority: priority,
          difficulty: diff,
        });
      });
    });

    // Article -> Crime
    cards.push({
      id: `FC-ART2CRIME-${crime.id}`,
      mode: 'article-crime',
      front: `What crime is defined and penalized under ${crime.article}?`,
      back: [
        `${crime.name}`,
        ...crime.modes.map((m) => m.modeTitle),
      ],
      legalBasis: `${crime.article} — ${crime.titleCode}`,
      explanation: crime.plainExplanation,
      memoryAid: crime.modes.map((m) => m.mnemonic).filter(Boolean).slice(0, 3).join(' • '),
      crimeId: crime.id,
      article: crime.article,
      crimeName: crime.name,
      titleName: crime.titleName,
      professorPriority: priority,
      difficulty: diff,
    });

    // Crime -> Article
    cards.push({
      id: `FC-CRIME2ART-${crime.id}`,
      mode: 'crime-article',
      front: `Give the statutory basis (law and article/section) of ${crime.name}.`,
      back: [`${crime.article}`, crime.lawType],
      legalBasis: crime.article,
      explanation: crime.classification,
      memoryAid: crime.titleCode,
      crimeId: crime.id,
      article: crime.article,
      crimeName: crime.name,
      titleName: crime.titleName,
      professorPriority: priority,
      difficulty: diff,
    });
  }

  // Distinguishing-element cards from the Distinction Engine
  for (const d of distinctions) {
    cards.push({
      id: `FC-DIST-${d.id}`,
      mode: 'distinguishing',
      front: `What is the EXACT distinguishing element between ${d.crimeA.name} and ${d.crimeB.name}?`,
      back: [d.crimeA.distinguishingElement, d.crimeB.distinguishingElement],
      legalBasis: `${d.crimeA.legalBasis} vs. ${d.crimeB.legalBasis}`,
      explanation: d.warningBanner,
      distinguishing: `${d.crimeA.name}: ${d.crimeA.distinguishingElement} | ${d.crimeB.name}: ${d.crimeB.distinguishingElement}`,
      crimeId: d.crimeA.id,
      article: d.crimeA.legalBasis,
      crimeName: `${d.crimeA.name} vs. ${d.crimeB.name}`,
      titleName: d.category,
      professorPriority: d.professorEmphasis,
      difficulty: 4,
    });
  }

  return cards;
}

export const flashcards = buildFlashcards();

/* Total is needed by `counts` above, which is evaluated after this module is
   fully initialised — exposing it as a getter avoids the TDZ problem. */
export const flashcardTotal = flashcards.length;

export const flashcardModes: { id: string; label: string; description: string }[] = [
  { id: 'crime-elements', label: 'Crime → Elements', description: 'Shown a crime, recall its exact elements.' },
  { id: 'act-elements', label: 'Punishable Act → Elements', description: 'Shown a particular mode, recall the elements of THAT mode only.' },
  { id: 'element-crime', label: 'Element → Crime', description: 'Shown a legal element, identify the crime.' },
  { id: 'distinguishing', label: 'Distinguishing Element', description: 'Shown two similar crimes, identify the exact difference.' },
  { id: 'article-crime', label: 'Article → Crime', description: 'Shown the article, identify the crime and its punishable acts.' },
  { id: 'crime-article', label: 'Crime → Article', description: 'Shown the crime, recall the statutory basis.' },
  { id: 'mixed', label: 'Mixed Recall', description: 'All card types shuffled together.' },
];

/* ------------------------- Examples (5-tier) ----------------------- */

function tierExamples(crime: Crime) {
  const mode = crime.modes[0];
  const firstElement = mode?.elements[0]?.exactWording ?? 'the first element of the offense';
  const lastElement = mode?.elements[mode.elements.length - 1]?.exactWording ?? 'the last element';
  return {
    crimeId: crime.id,
    simple: `Simple: One offender performs the act described in ${crime.article} (${mode?.modeTitle ?? crime.name}) and all elements — beginning with "${firstElement.slice(0, 90)}…" — are present. Charge: ${crime.name}.`,
    barLevel: `Bar-level: The facts supply every element of ${crime.name} except one, and the examiner adds a second candidate offense. Identify the missing element ("${lastElement.slice(0, 90)}…") and the crime that remains available; state the stage of execution only if ${crime.name} is divisible into stages.`,
    tricky: `Tricky: A qualifying or aggravating circumstance appears in the facts (relationship, abuse of superior strength, public office, or value of the property) that does not form part of the elements but changes the penalty or the designation of the offense. The elements remain those of ${crime.name}; the circumstance must be pleaded and proved separately, and must never be listed as an element.`,
    relatedCrime: `Closely related crime: compare with ${(crime.relatedCrimeIds ?? [])
      .map((id) => crimeById.get(id)?.name)
      .filter(Boolean)
      .join(', ') || 'the offenses enumerated in the Related Crimes section'}. The difference is normally ONE element — identify it before answering.`,
    factChange: `Slight change of fact: Change the offender's intent, the presence of force/violence, the identity or relationship of the parties, or the nature of the property involved. Each change should be run through the element checklist of ${crime.article} to see whether the crime remains, is downgraded to a lighter offense, or is upgraded. Use the One-Fact-Difference exercises in the Distinction Engine for the verified variations.`,
  };
}

const exampleCache = new Map<string, ReturnType<typeof tierExamples>>();
export function getExamples(crimeId: string) {
  if (!exampleCache.has(crimeId)) {
    const crime = crimeById.get(crimeId);
    if (!crime) return null;
    exampleCache.set(crimeId, tierExamples(crime));
  }
  return exampleCache.get(crimeId)!;
}

/* --------------------------- Search -------------------------------- */

export function searchCrimes(
  query: string,
  filters: {
    lawType?: string;
    titleCode?: string;
    professorOnly?: boolean;
    barTested?: boolean;
    difficulty?: number[];
    classification?: string;
  },
): Crime[] {
  const q = query.trim().toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  return crimes.filter((c) => {
    if (filters.lawType && filters.lawType !== 'all' && c.lawType !== filters.lawType) return false;
    if (filters.titleCode && filters.titleCode !== 'all' && c.titleCode !== filters.titleCode) return false;
    if (filters.professorOnly && c.vallenteExamCount === 0) return false;
    if (filters.barTested && c.barQuamtoCount === 0) return false;
    if (filters.difficulty && filters.difficulty.length > 0 && !filters.difficulty.includes(c.difficulty)) return false;
    if (filters.classification && filters.classification !== 'all' && c.classification !== filters.classification) return false;
    if (tokens.length === 0) return true;

    const haystack = [
      c.name,
      c.article,
      c.titleCode,
      c.titleName,
      c.classification,
      c.statutoryDefinition,
      c.plainExplanation,
      c.natureOfOffense,
      ...(c.amendments ?? []),
      ...(c.jurisprudence ?? []),
      ...c.modes.flatMap((m) => [
        m.modeTitle,
        m.mnemonic,
        ...m.elements.flatMap((e) => [e.exactWording, e.meaning, e.memoryAid, e.commonMisconception]),
      ]),
      ...(c.relatedCrimeIds ?? []).map((id) => crimeById.get(id)?.name ?? ''),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((t) => haystack.includes(t.replace(STOP, '')));
  });
}

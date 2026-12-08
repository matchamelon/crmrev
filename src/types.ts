export interface Element {
  exactWording: string;
  meaning: string;
  whatMustBeProven: string;
  satisfyingFacts: string;
  insufficientFacts: string;
  commonMisconception: string;
  exceptionOrQualification: string;
  memoryAid: string;
}

export interface Mode {
  modeTitle: string;
  mnemonic: string;
  source: string;
  elements: Element[];
}

export interface Stages {
  attemptedPossible?: boolean;
  frustratedPossible?: boolean;
  consummatedOnly?: boolean;
  classification?: string;
  ruleSummary?: string;
  attemptedExplanation?: string;
  frustratedExplanation?: string;
  consummatedExplanation?: string;
  source?: string;
}

export interface Crime {
  id: string;
  lawType: string;
  article: string;
  articleSort: number;
  rawArticle: string;
  name: string;
  titleCode: string;
  titleName: string;
  classification: string;
  amendments: string[];
  statutoryDefinition: string;
  plainExplanation: string;
  natureOfOffense: string;
  modes: Mode[];
  stages: Stages;
  jurisprudence: string[];
  blueNotesExcerpt: string;
  kpbVallenteExcerpt: string;
  relatedCrimeIds: string[];
  professorPriority: string;
  vallenteExamCount: number;
  vallenteExamIds: string[];
  barQuamtoCount: number;
  barQuamtoIds: string[];
  difficulty: number;
  sources: string[];
}

export interface VallenteItem {
  id: string;
  exam: string;
  year: number;
  examType: string;
  sourceFile: string;
  category: string;
  questionNumber: number;
  prompt: string;
  samplexAnswer: string;
  articles: string[];
}

export interface QuamtoItem {
  id: string;
  question: string;
  answer: string;
  barYears: string[];
  articles: string[];
}

export interface Explanation {
  answer: string;
  legalBasis: string;
  elements: string;
  application: string;
  conclusion: string;
  memoryAid: string;
}

export interface PracticeQuestion {
  id: string;
  level: number;
  module: string;
  topic: string;
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: Explanation;
  distractors: { choice: string; why: string }[];
  oneFactVariation: { change: string; answer: string; why: string };
  tags: string[];
  sourceProvenance: string;
  relatedCrimeIds: string[];
}

export interface DistinctionDimension {
  label: string;
  a: string;
  b: string;
}

export interface Distinction {
  id: string;
  title: string;
  category: string;
  professorEmphasis: string;
  warningBanner: string;
  crimeA: {
    id: string;
    name: string;
    legalBasis: string;
    offender: string;
    punishableAct: string;
    requiredIntent: string;
    distinguishingElement: string;
  };
  crimeB: {
    id: string;
    name: string;
    legalBasis: string;
    offender: string;
    punishableAct: string;
    requiredIntent: string;
    distinguishingElement: string;
  };
  oneFactVariations: {
    label: string;
    baseFacts: string;
    changedFact: string;
    affectedElement: string;
    resultingCrime: string;
    explanation: string;
  }[];
}

export interface AbsorptionDoctrine {
  id: string;
  name: string;
  legalBasis: string;
  definition: string;
  requisites: string[];
  penaltyRule: string;
  classicExamples: string[];
  exceptionsAndTraps: string[];
}

export interface AbsorptionMatrixRow {
  principalCrime: string;
  relatedAct: string;
  status: string;
  controllingRule: string;
  exception: string;
}

export interface AbsorptionData {
  doctrines: AbsorptionDoctrine[];
  matrix: AbsorptionMatrixRow[];
  networkEdges: {
    from: string;
    to: string;
    relation: string;
    color: string;
    note: string;
  }[];
}

export interface StageNode {
  id: string;
  label: string;
  question: string;
  yesNodeId?: string;
  yesOutcome?: { answer: string; rule: string; authority?: string };
  noOutcome?: { answer: string; rule: string; authority?: string };
}

export interface StagesData {
  id: string;
  title: string;
  summary: string;
  nodes: StageNode[];
  rules: { id: string; rule: string; explanation: string; authority?: string; examples?: string[] }[];
  crimeProfiles: {
    crimeId: string;
    crime: string;
    attempted: string;
    frustrated: string;
    consummated: string;
    note: string;
    source?: string;
  }[];
  exercises: {
    id: string;
    crime: string;
    variableTested: string;
    scenarios: { label: string; facts: string; stage: string; why: string }[];
  }[];
}

export interface ProfessorFocus {
  professor: { name: string; course: string; evidenceBase: string[]; disclaimer: string };
  methodology: { step: number; description: string }[];
  priorityTiers: { tier: number; label: string; description: string }[];
  tiers1_3: {
    crimeId: string;
    article: string;
    name: string;
    lawType: string;
    titleName: string;
    vallenteExamCount: number;
    barQuamtoCount: number;
    priorityTier: number;
    difficulty: number;
    professorPriority: string;
    reason: string;
  }[];
  signaturePatterns: {
    pattern: string;
    articles: string[];
    evidence: string;
    whyItMatters: string;
  }[];
  limitedTimeGuide: {
    rank: number;
    headline: string;
    reason: string;
    mustDo: string[];
    linkedCrimes: string[];
  }[];
  evidenceClassification: Record<string, string>;
  tier4Sample: { crimeId: string; article: string; name: string; difficulty: number; note: string }[];
}

export type FlashcardMode =
  | 'crime-elements'
  | 'act-elements'
  | 'element-crime'
  | 'distinguishing'
  | 'article-crime'
  | 'crime-article'
  | 'mixed';

export interface Flashcard {
  id: string;
  mode: FlashcardMode;
  front: string;
  back: string[];
  legalBasis: string;
  explanation: string;
  distinguishing?: string;
  memoryAid?: string;
  crimeId: string;
  article: string;
  crimeName: string;
  titleName: string;
  professorPriority: string;
  difficulty: number;
}

export interface ExampleSet {
  crimeId: string;
  simple: string;
  barLevel: string;
  tricky: string;
  relatedCrime: string;
  factChange: string;
}

export type DifficultyTag =
  | 'Need to memorize'
  | 'Frequently confused'
  | 'Need to understand'
  | 'Need more practice'
  | 'Already mastered';

export interface BookmarkEntry {
  key: string;
  kind: 'crime' | 'mode' | 'element' | 'doctrine' | 'diagram' | 'flashcard' | 'question' | 'distinction' | 'absorption';
  crimeId?: string;
  article?: string;
  crimeName?: string;
  label: string;
  detail?: string;
  createdAt: number;
}

export interface DifficultyEntry {
  key: string;
  tag: DifficultyTag;
  label: string;
  crimeId?: string;
  createdAt: number;
}

export interface SrsEntry {
  ease: number;
  interval: number;
  due: number;
  reps: number;
  lapses: number;
  lastGrade?: number;
}

export interface QuestionStat {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  lastAt: number;
}

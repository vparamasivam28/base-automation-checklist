import { allItems, categories as checklistCategories, TOTAL_CAPABILITIES, type ChecklistItem } from '../data/checklist.ts';

export type Answer = 'full' | 'partial' | 'manual' | 'na';
export type Answers = Record<number, Answer>;

export interface CategoryScore {
  id: string;
  title: string;
  /** Score over answered, applicable capabilities in this category only. */
  score: number | null;
  answered: number;
  total: number;
  applicable: number;
}

export interface AssessmentGap extends ChecklistItem {
  response: 'manual' | 'partial';
  categoryId: string;
  categoryTitle: string;
}

export interface AssessmentScore {
  answered: number;
  total: number;
  /** Number of answered questions excluding N/A, before duplicate normalisation. */
  applicable: number;
  naCount: number;
  complete: boolean;
  coveragePercentage: number;
  /** Overall unique capability groups represented by an applicable answer. */
  scoredCapabilities: number;
  totalCapabilities: number;
  /** Null when there are no applicable answers. Partial completion is provisional. */
  score: number | null;
  categories: CategoryScore[];
  gaps: AssessmentGap[];
  /** Manual before partial; source order breaks ties; one suggestion per capability. */
  topRecommendations: AssessmentGap[];
}

const values: Record<Exclude<Answer, 'na'>, number> = { full: 1, partial: 0.5, manual: 0 };
const validAnswers = new Set<Answer>(['full', 'partial', 'manual', 'na']);

/** Only restore known question IDs and valid answers from untrusted browser storage. */
export function normaliseAnswers(input: unknown): Answers {
  const result: Answers = {};
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return result;
  const candidate = input as Record<string, unknown>;
  for (const item of allItems) {
    if (!Object.prototype.hasOwnProperty.call(candidate, item.id)) continue;
    const value = candidate[String(item.id)];
    if (typeof value === 'string' && validAnswers.has(value as Answer)) result[item.id] = value as Answer;
  }
  return result;
}

function summarise(items: ChecklistItem[], answers: Answers) {
  const groups = new Map<string, number[]>();
  let answered = 0;
  let applicable = 0;
  let naCount = 0;

  for (const item of items) {
    const answer = answers[item.id];
    if (answer === undefined) continue;
    answered += 1;
    if (answer === 'na') {
      naCount += 1;
      continue;
    }
    applicable += 1;
    const group = groups.get(item.capability) ?? [];
    group.push(values[answer]);
    groups.set(item.capability, group);
  }

  // Average the responses inside a repeated capability first, then give each
  // unique capability one equal weight. Unanswered and N/A never become zeroes.
  const capabilityScores = [...groups.values()].map((group) => group.reduce((sum, value) => sum + value, 0) / group.length);
  const score = capabilityScores.length === 0
    ? null
    : Math.round(100 * capabilityScores.reduce((sum, value) => sum + value, 0) / capabilityScores.length);

  return { answered, applicable, naCount, scoredCapabilities: groups.size, score };
}

export function scoreAssessment(input: unknown = {}): AssessmentScore {
  const answers = normaliseAnswers(input);
  const overall = summarise(allItems, answers);
  const gaps: AssessmentGap[] = [];

  const categories: CategoryScore[] = checklistCategories.map((category) => {
    for (const item of category.items) {
      const response = answers[item.id];
      if (response === 'manual' || response === 'partial') {
        gaps.push({ ...item, response, categoryId: category.id, categoryTitle: category.title });
      }
    }
    const result = summarise(category.items, answers);
    return { id: category.id, title: category.title, score: result.score, answered: result.answered, total: category.items.length, applicable: result.applicable };
  });

  const prioritised = [...gaps].sort((a, b) => {
    const responseOrder = Number(a.response === 'partial') - Number(b.response === 'partial');
    return responseOrder || a.id - b.id;
  });
  const seen = new Set<string>();
  const topRecommendations = prioritised.filter((item) => {
    if (seen.has(item.capability)) return false;
    seen.add(item.capability);
    return true;
  }).slice(0, 3);

  return {
    ...overall,
    total: allItems.length,
    complete: overall.answered === allItems.length,
    coveragePercentage: Math.round(100 * overall.answered / allItems.length),
    totalCapabilities: TOTAL_CAPABILITIES,
    categories,
    gaps,
    topRecommendations,
  };
}

/** Descriptive bands for this checklist; these are not industry benchmarks. */
export function getMaturityLabel(score: number | null): string {
  if (score === null || !Number.isFinite(score)) return 'Not scored';
  if (score <= 25) return 'Manual-first operations';
  if (score <= 50) return 'Early automation';
  if (score <= 75) return 'Partially automated';
  if (score <= 90) return 'Advanced automation';
  return 'Highly automated';
}

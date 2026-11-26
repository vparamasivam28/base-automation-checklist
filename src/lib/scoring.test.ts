import test from 'node:test';
import assert from 'node:assert/strict';
import { allItems, categories, TOTAL_CAPABILITIES } from '../data/checklist.ts';
import { getMaturityLabel, normaliseAnswers, scoreAssessment, type Answer, type Answers } from './scoring.ts';

const answerAll = (value: Answer): Answers => Object.fromEntries(allItems.map((item) => [item.id, value]));

test('the verified source contains exactly 47 unique numbered questions across eight sections', () => {
  assert.equal(allItems.length, 47);
  assert.deepEqual(allItems.map((item) => item.id), Array.from({ length: 47 }, (_, index) => index + 1));
  assert.deepEqual(categories.map((category) => category.items.length), [9, 4, 9, 5, 5, 6, 5, 4]);
  assert.equal(TOTAL_CAPABILITIES, 46);
  assert.equal(allItems.find((item) => item.id === 38)?.capability, allItems.find((item) => item.id === 46)?.capability);
  assert.ok(allItems.every((item) => item.title && item.recommendation && item.sourcePage >= 4 && item.sourcePage <= 11));
});

test('no answers produce no score, no gaps and zero coverage', () => {
  const result = scoreAssessment({});
  assert.equal(result.score, null);
  assert.equal(result.answered, 0);
  assert.equal(result.complete, false);
  assert.equal(result.coveragePercentage, 0);
  assert.equal(result.applicable, 0);
  assert.deepEqual(result.gaps, []);
  assert.ok(result.categories.every((category) => category.score === null));
});

test('N/A is excluded, including when every question is N/A', () => {
  const mixed = scoreAssessment({ 1: 'full', 2: 'na', 3: 'manual' });
  assert.equal(mixed.score, 50);
  assert.equal(mixed.answered, 3);
  assert.equal(mixed.applicable, 2);
  assert.equal(mixed.naCount, 1);
  const noneApplicable = scoreAssessment(answerAll('na'));
  assert.equal(noneApplicable.complete, true);
  assert.equal(noneApplicable.coveragePercentage, 100);
  assert.equal(noneApplicable.score, null);
  assert.equal(noneApplicable.scoredCapabilities, 0);
});

test('full, partial and manual answers have 1, 0.5 and 0 weights', () => {
  assert.equal(scoreAssessment(answerAll('full')).score, 100);
  assert.equal(scoreAssessment(answerAll('partial')).score, 50);
  assert.equal(scoreAssessment(answerAll('manual')).score, 0);
  assert.equal(scoreAssessment({ 1: 'full', 2: 'partial', 3: 'manual' }).score, 50);
});

test('unanswered questions do not count as manual or make an incomplete result complete', () => {
  const result = scoreAssessment({ 1: 'full' });
  assert.equal(result.score, 100);
  assert.equal(result.complete, false);
  assert.equal(result.answered, 1);
  assert.equal(result.scoredCapabilities, 1);
  assert.equal(result.categories[0].answered, 1);
  assert.equal(result.categories[0].total, 9);
  assert.equal(result.categories[1].score, null);
});

test('duplicate capabilities receive one overall weight and contradictory answers are averaged', () => {
  const original = scoreAssessment({ 1: 'manual', 38: 'full' });
  const repeated = scoreAssessment({ 1: 'manual', 38: 'full', 46: 'full' });
  assert.equal(original.score, 50);
  assert.equal(repeated.score, 50);
  assert.equal(repeated.applicable, 3);
  assert.equal(repeated.scoredCapabilities, 2);
  const disagreement = scoreAssessment({ 1: 'manual', 38: 'full', 46: 'manual' });
  assert.equal(disagreement.score, 25);
  assert.equal(scoreAssessment({ 1: 'manual', 38: 'na', 46: 'full' }).score, 50);
});

test('recommendations prefer manual workflows, exclude N/A and deduplicate capabilities', () => {
  const result = scoreAssessment({ 1: 'partial', 2: 'full', 3: 'na', 38: 'manual', 46: 'manual', 47: 'manual' });
  assert.deepEqual(result.topRecommendations.map((item) => item.id), [38, 47, 1]);
  assert.equal(result.gaps.length, 4);
  assert.equal(new Set(result.topRecommendations.map((item) => item.capability)).size, 3);
});

test('corrupt saved values and unknown IDs never affect scoring', () => {
  assert.deepEqual(normaliseAnswers(null), {});
  assert.deepEqual(normaliseAnswers(['full']), {});
  assert.deepEqual(normaliseAnswers({ 1: 'full', 2: 'unexpected', 3: 1, 999: 'manual', email: 'someone@example.com' }), { 1: 'full' });
  const inherited = Object.create({ 1: 'manual' }) as Record<string, unknown>;
  inherited['2'] = 'full';
  assert.deepEqual(normaliseAnswers(inherited), { 2: 'full' });
  assert.equal(scoreAssessment({ 1: 'full', 999: 'manual' }).score, 100);
});

test('category scores and maturity boundary labels remain consistent', () => {
  const result = scoreAssessment({ 1: 'full', 2: 'manual', 10: 'partial' });
  assert.equal(result.categories.find((category) => category.id === 'orders')?.score, 50);
  assert.equal(result.categories.find((category) => category.id === 'shipping')?.score, 50);
  assert.equal(result.categories.find((category) => category.id === 'inventory')?.score, null);
  assert.deepEqual([0, 25, 26, 50, 51, 75, 76, 90, 91, 100].map(getMaturityLabel), [
    'Manual-first operations', 'Manual-first operations', 'Early automation', 'Early automation',
    'Partially automated', 'Partially automated', 'Advanced automation', 'Advanced automation',
    'Highly automated', 'Highly automated',
  ]);
  assert.equal(getMaturityLabel(null), 'Not scored');
});

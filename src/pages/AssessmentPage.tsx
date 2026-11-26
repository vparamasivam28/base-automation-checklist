import { useEffect, useRef, useState } from 'react';
import { allItems, categories } from '../data/checklist';
import type { Answer, Answers } from '../lib/scoring';
import { clearProgress, getProgressPreference, setProgressPreference, saveProgress } from '../lib/assessmentStorage';
import { trackEvent } from '../lib/tracking';

const responseOptions: { value: Answer; label: string; hint: string }[] = [
  { value: 'full', label: 'Automated', hint: 'Runs without routine manual steps' },
  { value: 'partial', label: 'Partly automated', hint: 'Some steps still need your team' },
  { value: 'manual', label: 'Manual', hint: 'Your team does this by hand' },
  { value: 'na', label: 'Not applicable', hint: 'Not relevant to your operation' },
];

export default function AssessmentPage({ answers, onChange, onFinish }: {
  answers: Answers; onChange: (value: Answers) => void; onFinish: () => void;
}) {
  const [sectionIndex, setSectionIndex] = useState(() => {
    const next = categories.findIndex(category => category.items.some(item => !answers[item.id]));
    return next < 0 ? 0 : next;
  });
  const [saveEnabled, setSaveEnabled] = useState(getProgressPreference);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const resumeTracked = useRef(false);
  const category = categories[sectionIndex];
  const answered = allItems.filter(item => answers[item.id]).length;
  const sectionAnswered = category.items.filter(item => answers[item.id]).length;
  const sectionComplete = sectionAnswered === category.items.length;
  const complete = answered === allItems.length;

  useEffect(() => { if (saveEnabled) setSaveFailed(!saveProgress(answers)); }, [answers, saveEnabled]);
  useEffect(() => {
    if (!resumeTracked.current && Object.keys(answers).length > 0) trackEvent('assessment_resume', { answered_count: Object.keys(answers).length });
    resumeTracked.current = true;
  }, []);

  function answerQuestion(id: number, answer: Answer) {
    if (answered === 0) trackEvent('assessment_start', { intent: 'assessment' });
    onChange({ ...answers, [id]: answer });
  }

  function changeSection(index: number) {
    setSectionIndex(index);
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => titleRef.current?.focus());
  }

  function next() {
    trackEvent('assessment_step_complete', { category_id: category.id, answered_count: sectionAnswered });
    if (sectionIndex < categories.length - 1) return changeSection(sectionIndex + 1);
    if (!complete) {
      changeSection(categories.findIndex(group => group.items.some(item => !answers[item.id])));
      return;
    }
    trackEvent('assessment_complete', { answered_count: answered });
    onFinish();
  }

  return <div className="assessment-shell page-wrap">
    <div className="assessment-top">
      <a className="text-link" href="/">Back to the checklist</a>
      <span className="eyebrow">Your automation audit</span>
      <h1>What is your team<br /><span className="marker">still doing by hand?</span></h1>
      <p className="page-intro">Work through one workflow at a time. Choose what happens today; use “Not applicable” for anything your business doesn’t need.</p>
      <div className="progress-caption"><strong>{answered} of {allItems.length} answered</strong><span>{Math.round(answered / allItems.length * 100)}% complete</span></div>
      <progress className="audit-progress" max={allItems.length} value={answered} aria-label="Assessment progress" />
    </div>
    <div className="assessment-layout">
      <aside className="assessment-sidebar" aria-label="Assessment workflows">
        <ol>{categories.map((group, index) => {
          const count = group.items.filter(item => answers[item.id]).length;
          return <li key={group.id}><button className={`section-tab${index === sectionIndex ? ' active' : ''}`} onClick={() => changeSection(index)} aria-current={index === sectionIndex ? 'step' : undefined}>
            <span className={`section-dot${count === group.items.length ? ' done' : ''}`} aria-hidden="true">{count === group.items.length ? '✓' : index + 1}</span>
            <span>{group.title}<small>{count} / {group.items.length} answered</small></span>
          </button></li>;
        })}</ol>
        <div className="save-control">
          <label><input type="checkbox" checked={saveEnabled} onChange={e => { setSaveEnabled(e.target.checked); setProgressPreference(e.target.checked); if (!e.target.checked) { clearProgress(); setSaveFailed(false); } }} />Save progress on this device</label>
          <p>Only your answers are saved, for up to 30 days. Contact details are never saved here.</p>
          {saveFailed && <p role="status">Your browser can’t save progress. Keep this page open to finish.</p>}
          <button type="button" className="text-button" onClick={() => setShowReset(true)}>Reset answers</button>
          {showReset && <div className="reset-confirm" role="group" aria-label="Confirm reset"><p>Clear all your answers?</p><button className="button button-small" onClick={() => { clearProgress(); onChange({}); setShowReset(false); changeSection(0); trackEvent('assessment_reset'); }}>Clear answers</button><button className="text-button" onClick={() => setShowReset(false)}>Keep answers</button></div>}
        </div>
      </aside>
      <section className="questions-section" aria-labelledby="section-title">
        <div className="section-heading"><span className="eyebrow">Workflow {sectionIndex + 1} of {categories.length}</span><h2 id="section-title" ref={titleRef} tabIndex={-1}>{category.title}</h2><p>{category.description}</p></div>
        <div className="question-list">{category.items.map(item => <fieldset className="question-card" key={item.id}>
          <legend><span className="question-number">{String(item.id).padStart(2, '0')}</span>{item.title}</legend>
          {item.description && <p className="question-context">{item.description}</p>}
          <div className="answer-options">{responseOptions.map(option => <label key={option.value} className={`answer-option${answers[item.id] === option.value ? ' selected' : ''}`}>
            <input type="radio" name={`workflow-${item.id}`} value={option.value} checked={answers[item.id] === option.value} onChange={() => answerQuestion(item.id, option.value)} />
            <span>{option.label}</span>
          </label>)}</div>
        </fieldset>)}</div>
        <div className="section-actions"><button className="button button-outline" disabled={sectionIndex === 0} onClick={() => changeSection(sectionIndex - 1)}>Previous workflow</button><div><p className="section-validation" aria-live="polite">{sectionComplete ? 'This workflow is complete.' : `${category.items.length - sectionAnswered} more to answer in this workflow.`}</p><button className="button" disabled={!sectionComplete} onClick={next}>{sectionIndex === categories.length - 1 ? (complete ? 'See my automation score' : 'Finish unanswered workflows') : 'Next workflow'}</button></div></div>
      </section>
    </div>
  </div>;
}

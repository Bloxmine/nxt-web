import { SCENARIOS } from '@nxt/sim';
import { Fragment, useState, type ReactNode } from 'react';
import { Dialog } from '../components/Dialog';
import { useEditor } from '../editor/EditorContext';
import { iconUrl } from '../lib/icons';
import { useSimulator } from '../sim/SimulatorContext';
import { TUTORIALS, type Tutorial } from './content';
import { t } from '../lib/i18n';

const KEY = 'nxt-web-studio:tutorials';

/** Furthest step reached per tutorial (remembered per browser). */
export function loadProgress(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

function saveProgress(key: string, step: number): void {
  try {
    const p = loadProgress();
    p[key] = Math.max(p[key] ?? 0, step);
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Progress is a convenience only.
  }
}

/** Instruction text: paragraphs separated by blank lines, **bold**. */
function rich(text: string): ReactNode {
  return text
    .split('\n\n')
    .map((para, i) => (
      <p key={i}>
        {para
          .split(/\*\*(.+?)\*\*/)
          .map((part, k) =>
            k % 2 ? <strong key={k}>{part}</strong> : <Fragment key={k}>{part}</Fragment>,
          )}
      </p>
    ));
}

/** Help → Tutorials: pick a tutorial (shows how far you got). */
export function TutorialPicker({
  onStart,
  onClose,
}: {
  onStart(t: Tutorial, step: number): void;
  onClose(): void;
}) {
  const progress = loadProgress();
  return (
    <Dialog title={t('Tutorials')} icon="help" width={520} onClose={onClose}>
      <p style={{ marginTop: 0 }}>
        {t(
          'Step-by-step lessons. Each step checks your program (and the simulator) and ticks itself off when it is done.',
        )}
      </p>
      <ul className="pick-list tutorials">
        {TUTORIALS.map((tut) => {
          const reached = progress[tut.key] ?? 0;
          const done = reached >= tut.steps.length - 1;
          return (
            <li key={tut.key} onClick={() => onStart(tut, done ? 0 : reached)}>
              <img src={iconUrl(done ? 'tick' : 'star')} alt="" />
              <strong>{tut.title}</strong>
              <span>
                {tut.summary} · {tut.level} ·{' '}
                {done
                  ? t('done')
                  : t('{reached}/{length} steps', { reached: reached, length: tut.steps.length })}
              </span>
              <button type="button" className="btn" style={{ minWidth: 0 }}>
                {done ? t('Again') : reached > 0 ? t('Continue') : t('Start')}
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}

/** The current tutorial step, floating over the editor. */
export function TutorialPanel({
  tutorial,
  initialStep,
  onClose,
}: {
  tutorial: Tutorial;
  initialStep: number;
  onClose(): void;
}) {
  const { state } = useEditor();
  const sim = useSimulator();
  const [index, setIndex] = useState(initialStep);
  const [showHint, setShowHint] = useState(false);
  /** Steps finished in this session (earlier progress counts as finished). */
  const [finished, setFinished] = useState<ReadonlySet<number>>(
    () => new Set(Array.from({ length: initialStep }, (_, i) => i)),
  );
  const step = tutorial.steps[index]!;
  void sim.tick; // re-check as the simulation runs
  const done = (() => {
    try {
      return step.check ? step.check({ program: state.program, sim: sim.sim }) : true;
    } catch {
      return false;
    }
  })();
  const last = index === tutorial.steps.length - 1;
  const mat = step.mat ? SCENARIOS.find((s) => s.id === step.mat) : undefined;
  const go = (to: number) => {
    if (done) setFinished((f) => new Set(f).add(index));
    setIndex(to);
    setShowHint(false);
    saveProgress(tutorial.key, to);
  };

  return (
    <aside className="tutorial" aria-label={t('Tutorial: {title}', { title: tutorial.title })}>
      <div className="title-bar">
        <img src={iconUrl('help')} alt="" />
        {tutorial.title}
        <span className="doc">
          {t('— step {n} of {count}', { n: index + 1, count: tutorial.steps.length })}
        </span>
        <button
          type="button"
          className="dialog-close"
          style={{ marginLeft: 'auto' }}
          aria-label={t('Close tutorial')}
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="tutorial-progress" aria-hidden="true">
        {tutorial.steps.map((_, i) => (
          <span
            key={i}
            className={i === index ? 'now' : finished.has(i) ? 'past' : i < index ? 'skipped' : ''}
          />
        ))}
      </div>
      <div className="tutorial-body">
        <h3>{step.title}</h3>
        {rich(step.text)}
        {showHint && step.hint && <p className="tutorial-hint">{step.hint}</p>}
        {step.check && (
          <p className={`tutorial-status ${done ? 'done' : ''}`} role="status">
            <img src={iconUrl(done ? 'tick' : 'hourglass')} alt="" />
            {done ? t('Done!') : t('Waiting for you…')}
          </p>
        )}
      </div>
      <div className="tutorial-actions">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
          {t('Back')}
        </button>
        {step.hint && !done && (
          <button type="button" className="btn" onClick={() => setShowHint(true)}>
            {t('Hint')}
          </button>
        )}
        {mat && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              sim.setScenario(mat.id);
              sim.setOpen(true);
            }}
          >
            <img src={iconUrl('map')} alt="" /> {t('Use the {name} mat', { name: t(mat.name) })}
          </button>
        )}
        <span style={{ flex: 1 }} />
        {last ? (
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              saveProgress(tutorial.key, tutorial.steps.length - 1);
              onClose();
            }}
          >
            {t('Finish')}
          </button>
        ) : (
          <button
            type="button"
            className={`btn ${done ? 'primary glow' : ''}`}
            onClick={() => go(index + 1)}
            title={done ? t('Next step') : t('You can skip ahead, but this step is not done yet')}
          >
            {t('Next')}
          </button>
        )}
      </div>
    </aside>
  );
}

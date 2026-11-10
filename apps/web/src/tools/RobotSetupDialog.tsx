import { useState } from 'react';
import { Dialog } from '../components/Dialog';
import { iconUrl } from '../lib/icons';
import {
  CAR_ROBOT,
  DEFAULT_ROBOT,
  loadRobot,
  saveRobot,
  WHEEL_PRESETS,
  type RobotSetup,
} from '../lib/robot';
import { mark, t } from '../lib/i18n';

/** Tools → Robot setup: wheel size, track width and sensor positions of your robot. */
export function RobotSetupDialog({
  onClose,
  onSaved,
}: {
  onClose(): void;
  onSaved?(robot: RobotSetup): void;
}) {
  const [robot, setRobot] = useState(loadRobot);
  const set = <K extends keyof RobotSetup>(k: K, v: RobotSetup[K]) =>
    setRobot((r) => ({ ...r, [k]: v }));
  const num = (
    k:
      | 'wheelDiameter'
      | 'track'
      | 'lightOffset'
      | 'sonarOffset'
      | 'bumperOffset'
      | 'wheelbase'
      | 'steerLock'
      | 'steerAngle',
    label: string,
    step = 0.5,
    unit = 'cm',
  ) => (
    <label className="robot-field">
      {t(label)}
      <input
        className="num-input"
        type="number"
        min={0}
        step={step}
        value={robot[k]}
        onChange={(e) => !Number.isNaN(e.target.valueAsNumber) && set(k, e.target.valueAsNumber)}
      />
      {unit}
    </label>
  );
  return (
    <Dialog
      title={t('Robot setup')}
      icon="wrench"
      width={480}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn"
            onClick={() => setRobot(robot.kind === 'car' ? CAR_ROBOT : DEFAULT_ROBOT)}
          >
            {t('Defaults')}
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              saveRobot(robot);
              onSaved?.(robot);
              onClose();
            }}
          >
            {t('Save')}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            {t('Cancel')}
          </button>
        </>
      }
    >
      <div className="robot-setup">
        <p style={{ marginTop: 0 }}>
          {t(
            'Tell the simulator and the calculator how your robot is built, so turns and distances match the real one.',
          )}
        </p>
        <div className="robot-kinds" role="radiogroup" aria-label={t('Kind of robot')}>
          {(
            [
              [
                'wheels',
                t('Two-wheel robot'),
                t('Steers by turning its wheels at different speeds.'),
              ],
              ['car', t('Car'), t('A motor turns the front wheels; the others drive.')],
            ] as const
          ).map(([kind, title, text]) => (
            <label key={kind} className={`robot-kind ${robot.kind === kind ? 'active' : ''}`}>
              <input
                type="radio"
                name="robot-kind"
                checked={robot.kind === kind}
                onChange={() =>
                  // Switching kind starts from that kind's measurements, keeping the wheel.
                  setRobot((r) => ({
                    ...(kind === 'car' ? CAR_ROBOT : DEFAULT_ROBOT),
                    wheelDiameter: r.wheelDiameter,
                  }))
                }
              />
              <strong>{title}</strong>
              <span>{text}</span>
            </label>
          ))}
        </div>
        {robot.kind === 'car' && (
          <fieldset className="groupbox">
            <legend>{t('Steering')}</legend>
            <label className="robot-field">
              {t('Steering motor')}
              <select
                aria-label={t('Steering motor')}
                value={robot.steer}
                onChange={(e) => set('steer', e.target.value as RobotSetup['steer'])}
              >
                {['A', 'B', 'C'].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            {num('wheelbase', mark('Wheelbase (rear to front axle)'))}
            {num('steerLock', mark('Motor turn to full lock'), 5, '°')}
            {num('steerAngle', mark('Wheel angle at full lock'), 1, '°')}
            {(robot.steer === robot.left || robot.steer === robot.right) && (
              <p className="notice">
                <img src={iconUrl('error')} alt="" /> {t('The steering motor also drives a wheel.')}
              </p>
            )}
            <p className="sim-muted">
              {t(
                'At full lock the front wheels hit their end and the steering motor stops, as on a real car. Turning the motor forwards steers right.',
              )}
            </p>
          </fieldset>
        )}
        <fieldset className="groupbox">
          <legend>{robot.kind === 'car' ? t('Rear wheels') : t('Wheels')}</legend>
          <label className="robot-field">
            {t('Wheel')}
            <select
              aria-label={t('Wheel preset')}
              value={WHEEL_PRESETS.find(([, d]) => d === robot.wheelDiameter)?.[1] ?? ''}
              onChange={(e) => e.target.value && set('wheelDiameter', Number(e.target.value))}
            >
              <option value="">{t('Custom')}</option>
              {WHEEL_PRESETS.map(([name, d]) => (
                <option key={name} value={d}>
                  {t(name)}
                </option>
              ))}
            </select>
          </label>
          {num('wheelDiameter', mark('Diameter'), 0.1)}
          {num('track', mark('Track (between the wheels)'))}
          <label className="robot-field">
            {t('Left wheel motor')}
            <select
              aria-label={t('Left wheel motor')}
              value={robot.left}
              onChange={(e) => set('left', e.target.value as RobotSetup['left'])}
            >
              {['A', 'B', 'C'].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            {t('right')}
            <select
              aria-label={t('Right wheel motor')}
              value={robot.right}
              onChange={(e) => set('right', e.target.value as RobotSetup['right'])}
            >
              {['A', 'B', 'C'].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </fieldset>
        <fieldset className="groupbox">
          <legend>
            {robot.kind === 'car'
              ? t('Sensors (distance in front of the rear axle)')
              : t('Sensors (distance in front of the wheels)')}
          </legend>
          {num('lightOffset', mark('Light or color sensor'))}
          {num('sonarOffset', mark('Ultrasonic sensor'))}
          {num('bumperOffset', mark('Touch sensor bumper'))}
        </fieldset>
        <p className="sim-muted">
          <img src={iconUrl('information')} alt="" style={{ width: 12, verticalAlign: -2 }} />{' '}
          {t('Measure the track from the middle of one tyre to the middle of the other.')}
        </p>
      </div>
    </Dialog>
  );
}

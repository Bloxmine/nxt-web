import { useContext, type ReactNode } from 'react';
import { iconUrl } from '../lib/icons';
import { WiredContext } from './wired';
import { t } from '../lib/i18n';

/** A labelled row in the configuration panel. */
export function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: string | undefined;
  children: ReactNode;
}) {
  const wired = useContext(WiredContext).has(label);
  return (
    <div className="field" role="group" aria-label={t(label)}>
      <span className="label">
        {icon && <img src={iconUrl(icon)} alt="" />}
        {t(label)}
      </span>
      {wired ? (
        <fieldset
          className="controls wired"
          disabled
          title={t('This value comes from a data wire, so the setting here is not used.')}
        >
          {children}
          <span className="wired-note">{t('⇠ from a wire')}</span>
        </fieldset>
      ) : (
        <div className="controls">{children}</div>
      )}
    </div>
  );
}

/** Number box that ignores invalid input. */
export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  width,
}: {
  value: number;
  onChange(value: number): void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  width?: number;
}) {
  return (
    <input
      className="num-input"
      type="number"
      aria-label={t(label)}
      value={Number.isFinite(value) ? value : ''}
      min={min}
      max={max}
      step={step}
      style={width ? { width } : undefined}
      onChange={(e) => {
        const n = e.target.valueAsNumber;
        if (!Number.isNaN(n)) onChange(n);
      }}
    />
  );
}

/** Slider plus number box, like the classic power control. */
export function Slider({
  value,
  onChange,
  min,
  max,
  label,
  end,
}: {
  value: number;
  onChange(value: number): void;
  min: number;
  max: number;
  label: string;
  /** Shown at the slider's right end (for example the right-hand motor). */
  end?: ReactNode;
}) {
  return (
    <>
      <input
        type="range"
        aria-label={t(label)}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
      {end}
      <NumberInput
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        label={t('{label} value', { label: t(label) })}
        width={46}
      />
    </>
  );
}

/** Group of radio buttons. */
export function Radios<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange(value: T): void;
}) {
  return (
    <>
      {options.map(([key, text]) => (
        <label key={key} className="radio">
          <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
          {t(text)}
        </label>
      ))}
    </>
  );
}

/** Drop-down list. */
export function Select<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly (readonly [T, string])[];
  onChange(value: T): void;
  label: string;
}) {
  return (
    <select
      aria-label={t(label)}
      value={String(value)}
      onChange={(e) => {
        const match = options.find(([key]) => String(key) === e.target.value);
        if (match) onChange(match[0]);
      }}
    >
      {options.map(([key, text]) => (
        <option key={String(key)} value={String(key)}>
          {t(text)}
        </option>
      ))}
    </select>
  );
}

/** Up / down / stop direction buttons. */
export function DirectionButtons({
  value,
  onChange,
}: {
  value: 'forward' | 'backward' | 'stop';
  onChange(value: 'forward' | 'backward' | 'stop'): void;
}) {
  const options = [
    ['forward', '▲', t('Forward')],
    ['backward', '▼', t('Backward')],
    ['stop', '■', t('Stop')],
  ] as const;
  return (
    <div className="dir-buttons" role="radiogroup" aria-label={t('Direction')}>
      {options.map(([key, glyph, text]) => (
        <button
          key={key}
          type="button"
          role="radio"
          aria-checked={value === key}
          aria-label={text}
          title={text}
          className={`dir-btn ${value === key ? 'on' : ''}`}
          onClick={() => onChange(key)}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}

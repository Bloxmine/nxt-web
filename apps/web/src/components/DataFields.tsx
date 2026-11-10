import type { Block } from '@nxt/blocks';
import { Field, NumberInput, Radios, Select } from './fields';
import { mark, t } from '../lib/i18n';

type DataBlock = Extract<
  Block,
  { kind: 'math' | 'compare' | 'logic' | 'range' | 'random' | 'numberToText' | 'text' }
>;

const TRUE_FALSE = [
  ['true', mark('True')],
  ['false', mark('False')],
] as const;

/** Settings for the Data and Advanced blocks. Wired inputs override these. */
export function DataFields({
  block,
  update,
}: {
  block: Block;
  update(patch: Partial<Block>): void;
}) {
  const b = block as DataBlock;
  const set = (patch: Partial<DataBlock>) => update(patch as Partial<Block>);
  switch (b.kind) {
    case 'math':
    case 'compare':
      return (
        <>
          <Field label={mark('Operation')} icon={b.kind === 'math' ? 'calculator' : 'arrow_divide'}>
            {b.kind === 'math' ? (
              <Select
                label={mark('Operation')}
                value={b.op}
                options={[
                  ['+', t('Addition')],
                  ['-', t('Subtraction')],
                  ['*', t('Multiplication')],
                  ['/', t('Division')],
                ]}
                onChange={(op) => set({ op })}
              />
            ) : (
              <Select
                label={mark('Operation')}
                value={b.op}
                options={[
                  ['<', t('Less than')],
                  ['>', t('Greater than')],
                  ['=', t('Equals')],
                ]}
                onChange={(op) => set({ op })}
              />
            )}
          </Field>
          <Field label="A">
            <NumberInput label="A" value={b.a} onChange={(a) => set({ a })} />
          </Field>
          <Field label="B">
            <NumberInput label="B" value={b.b} onChange={(v) => set({ b: v })} />
          </Field>
        </>
      );
    case 'logic':
      return (
        <>
          <Field label={mark('Operation')} icon="arrow_join">
            <Select
              label={mark('Operation')}
              value={b.op}
              options={[
                ['and', t('And')],
                ['or', t('Or')],
                ['xor', t('Xor')],
                ['not', t('Not')],
              ]}
              onChange={(op) => set({ op })}
            />
          </Field>
          <Field label="A">
            <Radios
              name={`la-${b.id}`}
              value={b.a ? 'true' : 'false'}
              options={TRUE_FALSE}
              onChange={(x) => set({ a: x === 'true' })}
            />
          </Field>
          {b.op !== 'not' && (
            <Field label="B">
              <Radios
                name={`lb-${b.id}`}
                value={b.b ? 'true' : 'false'}
                options={TRUE_FALSE}
                onChange={(x) => set({ b: x === 'true' })}
              />
            </Field>
          )}
        </>
      );
    case 'range':
      return (
        <>
          <Field label={mark('Operation')} icon="ruler">
            <Radios
              name={`range-${b.id}`}
              value={b.inside ? 'inside' : 'outside'}
              options={[
                ['inside', t('Inside range')],
                ['outside', t('Outside range')],
              ]}
              onChange={(x) => set({ inside: x === 'inside' })}
            />
          </Field>
          <Field label={mark('Range')}>
            <NumberInput label={mark('Low')} value={b.low} onChange={(low) => set({ low })} />
            {t('to')}
            <NumberInput label={mark('High')} value={b.high} onChange={(high) => set({ high })} />
          </Field>
          <Field label={mark('Test value')}>
            <NumberInput
              label={mark('Test value')}
              value={b.value}
              onChange={(value) => set({ value })}
            />
          </Field>
        </>
      );
    case 'random':
      return (
        <Field label={mark('Range')} icon="dice">
          <NumberInput label={mark('Minimum')} value={b.min} onChange={(min) => set({ min })} />
          {t('to')}
          <NumberInput label={mark('Maximum')} value={b.max} onChange={(max) => set({ max })} />
        </Field>
      );
    case 'numberToText':
      return (
        <Field label={mark('Number')} icon="textfield">
          <NumberInput
            label={mark('Number')}
            value={b.value}
            onChange={(value) => set({ value })}
          />
        </Field>
      );
    case 'text':
      return (
        <>
          {(['a', 'b', 'c'] as const).map((k) => (
            <Field key={k} label={k.toUpperCase()} icon={k === 'a' ? 'font' : undefined}>
              <input
                className="text-input"
                aria-label={t('Text {v1}', { v1: k.toUpperCase() })}
                value={b[k]}
                onChange={(e) => set({ [k]: e.target.value })}
              />
            </Field>
          ))}
        </>
      );
    default:
      return null;
  }
}

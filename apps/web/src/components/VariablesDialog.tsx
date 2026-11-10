import { walkProgram, type Program } from '@nxt/blocks';
import { useState } from 'react';
import { useEditor } from '../editor/EditorContext';
import { iconUrl } from '../lib/icons';
import { Dialog } from './Dialog';
import { t } from '../lib/i18n';

/** Add and delete number variables (Edit → Define Variables). */
export function VariablesDialog({ onClose }: { onClose(): void }) {
  const { state, dispatch } = useEditor();
  const [name, setName] = useState('');
  const [newType, setNewType] = useState<'number' | 'logic' | 'text'>('number');
  const names = state.program.variables.map((v) => v.name);
  const trimmed = name.trim();
  const invalid = trimmed === '' || names.includes(trimmed) || trimmed.startsWith('__');

  const usage = (variable: string, program: Program) => {
    let count = 0;
    walkProgram(program, (b) => {
      if (
        (b.kind === 'variable' && b.name === variable) ||
        (b.kind === 'display' && b.action === 'variable' && b.variable === variable)
      ) {
        count++;
      }
    });
    return count;
  };

  return (
    <Dialog
      title={t('Edit Variables')}
      icon="tag_red"
      width={380}
      onClose={onClose}
      footer={
        <button type="button" className="btn" onClick={onClose}>
          {t('Close')}
        </button>
      }
    >
      <div className="list-box" style={{ marginBottom: 8 }}>
        <table>
          <thead>
            <tr>
              <th>{t('Name')}</th>
              <th>{t('Type')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {state.program.variables.map((v) => (
              <tr key={v.name}>
                <td>{v.name}</td>
                <td>
                  {v.type === 'logic' ? t('Logic') : v.type === 'text' ? t('Text') : t('Number')}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ minWidth: 0 }}
                    aria-label={t('Delete {name}', { name: v.name })}
                    onClick={() => {
                      const used = usage(v.name, state.program);
                      if (
                        used &&
                        !window.confirm(
                          t('"{name}" is used by {used} block(s). Delete it anyway?', {
                            name: v.name,
                            used: used,
                          }),
                        )
                      )
                        return;
                      dispatch({
                        type: 'edit',
                        update: (p) => ({
                          ...p,
                          variables: p.variables.filter((x) => x.name !== v.name),
                        }),
                      });
                    }}
                  >
                    <img src={iconUrl('delete')} alt="" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form
        style={{ display: 'flex', gap: 6 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (invalid) return;
          dispatch({
            type: 'edit',
            update: (p) => ({
              ...p,
              variables: [...p.variables, { name: trimmed, type: newType }],
            }),
          });
          setName('');
        }}
      >
        <input
          className="text-input"
          aria-label={t('New variable name')}
          placeholder={t('New variable name')}
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value)}
        />
        <select
          aria-label={t('New variable type')}
          value={newType}
          onChange={(e) => setNewType(e.target.value as 'number' | 'logic' | 'text')}
        >
          <option value="number">{t('Number')}</option>
          <option value="logic">{t('Logic')}</option>
          <option value="text">{t('Text')}</option>
        </select>
        <button type="submit" className="btn" disabled={invalid}>
          <img src={iconUrl('tag_red')} alt="" />
          {t('Create')}
        </button>
      </form>
    </Dialog>
  );
}

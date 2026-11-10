import { Dialog } from './Dialog';
import { t, mark } from '../lib/i18n';

const GROUPS: [string, [string, string][]][] = [
  [
    mark('Program'),
    [
      ['Ctrl+S', mark('Save (Ctrl+Shift+S: save as)')],
      ['Ctrl+O', mark('Open a program')],
      ['Ctrl+Z / Ctrl+Y', mark('Undo / redo')],
      ['Ctrl+K', mark('Command palette: find any command, block or example')],
      ['Ctrl+F', mark('Find in the program')],
      ['F1', mark('Open the user guide')],
    ],
  ],
  [
    mark('Blocks'),
    [
      [mark('I or Insert'), mark('Insert a block after the selected one')],
      ['W', mark('Connect a data wire')],
      ['Ctrl+C / X / V', mark('Copy, cut, paste')],
      ['Ctrl+D', mark('Duplicate')],
      ['Ctrl+A', mark('Select all')],
      ['Delete', mark('Delete the selected blocks')],
      [mark('Arrow keys'), mark('Move the selection between blocks')],
      ['Alt+← / Alt+→', mark('Move the selected block along the beam')],
      ['Escape', mark('Clear the selection or close a dialog')],
      ['Ctrl++ / Ctrl+-', mark('Zoom in / out')],
    ],
  ],
  [
    mark('Simulator'),
    [
      ['F5', mark('Run in the simulator')],
      ['F9', mark('Toggle a breakpoint on the selected block')],
      ['← Enter →', mark('The brick’s buttons, while the simulator has focus')],
    ],
  ],
];

/** Help → Keyboard shortcuts. */
export function ShortcutsDialog({ onClose }: { onClose(): void }) {
  return (
    <Dialog title={t('Keyboard shortcuts')} icon="keyboard" width={520} onClose={onClose}>
      {GROUPS.map(([title, rows]) => (
        <fieldset key={title} className="groupbox">
          <legend>{t(title)}</legend>
          <table className="shortcut-table">
            <tbody>
              {rows.map(([keys, what]) => (
                <tr key={keys}>
                  <th>
                    <kbd>{t(keys)}</kbd>
                  </th>
                  <td>{t(what)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </fieldset>
      ))}
    </Dialog>
  );
}

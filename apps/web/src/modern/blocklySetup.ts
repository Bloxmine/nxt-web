import * as Blockly from 'blockly';
import { CONDITION_SOURCES, PORT_SET_NAMES } from './convert';
import { language, mark, t } from '../lib/i18n';

/**
 * Blockly block definitions and theme for the modern view. Loaded on demand (dynamic
 * import), so the classic editor does not pay for Blockly.
 */

const COLOR = {
  action: '#39a12f',
  sensor: '#c2a800',
  flow: '#e17f12',
  data: '#d8402f',
  custom: '#3b9be0',
  classic: '#8a8f96',
};

// Dropdown options as a function, so Blockly asks for them (in the current language)
// each time it shows them.
const dd = (items: readonly (readonly [string, string])[]) => () =>
  items.map(([label, value]) => [t(label), value]);
const DIRECTION = dd([
  [mark('forward'), 'forward'],
  [mark('backward'), 'backward'],
  [mark('stop'), 'stop'],
]);
const UNIT = dd([
  [mark('unlimited'), 'unlimited'],
  [mark('degrees'), 'degrees'],
  [mark('rotations'), 'rotations'],
  [mark('seconds'), 'seconds'],
]);
const NEXT = dd([
  [mark('brake'), 'brake'],
  [mark('coast'), 'coast'],
]);

/** The generic condition fields (source, port, compare, value, action, button). */
const conditionArgs = (first: number) => ({
  text: `%${first} %${first + 1} %${first + 2} %${first + 3} %${first + 4} %${first + 5} %${first + 6}`,
  args: [
    {
      type: 'field_dropdown',
      name: 'SOURCE',
      options: dd(CONDITION_SOURCES.map((s) => [s, s] as const)),
    },
    { type: 'field_label', name: 'L_ON', text: t('on') },
    {
      type: 'field_dropdown',
      name: 'PORT',
      options: dd([
        [mark('port 1'), '1'],
        [mark('port 2'), '2'],
        [mark('port 3'), '3'],
        [mark('port 4'), '4'],
        [mark('motor A'), 'A'],
        [mark('motor B'), 'B'],
        [mark('motor C'), 'C'],
      ]),
    },
    {
      type: 'field_dropdown',
      name: 'COMPARE',
      options: dd([
        ['<', '<'],
        ['>', '>'],
      ]),
    },
    { type: 'field_number', name: 'VALUE', value: 50 },
    {
      type: 'field_dropdown',
      name: 'ACTION',
      options: dd([
        [mark('pressed'), 'pressed'],
        [mark('released'), 'released'],
        [mark('bumped'), 'bumped'],
      ]),
    },
    {
      type: 'field_dropdown',
      name: 'BUTTON',
      options: dd([
        [mark('enter'), 'enter'],
        [mark('left'), 'left'],
        [mark('right'), 'right'],
      ]),
    },
  ],
});

let extensionsDefined = false;
let definedFor: string | null = null;

const CONDITION_FIELDS = ['SOURCE', 'L_ON', 'PORT', 'COMPARE', 'VALUE', 'ACTION', 'BUTTON'];

/** Shows only the fields that apply to the chosen loop mode and sensor. */
function updateVisibility(block: Blockly.Block): void {
  const show = (name: string, visible: boolean) => block.getField(name)?.setVisible(visible);
  const mode = block.getField('MODE') ? block.getFieldValue('MODE') : 'sensor';
  show('COUNT', mode === 'count');
  show('L_TIMES', mode === 'count');
  show('SECONDS', mode === 'time');
  show('L_S', mode === 'time');
  const sensor = mode === 'sensor';
  const source = block.getFieldValue('SOURCE');
  const pressed = source === 'touch' || source === 'button';
  for (const f of CONDITION_FIELDS) show(f, sensor);
  if (sensor) {
    show('L_ON', source !== 'button');
    show('PORT', source !== 'button');
    show('COMPARE', !pressed);
    show('VALUE', !pressed);
    show('ACTION', pressed);
    show('BUTTON', source === 'button');
  }
  if (block instanceof Blockly.BlockSvg && block.rendered) block.queueRender();
}

/** Shows only the fields that matter for a move, motor, sound or display block's settings. */
function updateFields(block: Blockly.Block): void {
  const show = (name: string, visible: boolean) => block.getField(name)?.setVisible(visible);
  const value = (name: string) => (block.getField(name) ? block.getFieldValue(name) : null);
  switch (block.type) {
    case 'nxt_move':
    case 'nxt_motor': {
      const running = value('DIRECTION') !== 'stop';
      const limited = value('UNIT') !== 'unlimited';
      for (const f of ['L_STEERING', 'STEERING', 'L_POWER', 'POWER', 'UNIT']) show(f, running);
      show('VALUE', running && limited);
      show('L_WAIT', running && limited);
      show('WAIT', running && limited);
      break;
    }
    case 'nxt_sound': {
      const action = value('ACTION');
      const tone = action === 'tone';
      const playing = action !== 'stop';
      for (const f of ['FREQ', 'L_HZ', 'L_FOR', 'SECONDS', 'L_S']) show(f, tone);
      show('FILE', action === 'file');
      for (const f of ['L_VOLUME', 'VOLUME', 'L_WAIT', 'WAIT']) show(f, playing);
      break;
    }
    case 'nxt_display': {
      const action = value('ACTION');
      const text = action === 'text';
      for (const f of ['TEXT', 'L_AT', 'X', 'L_LINE', 'LINE']) show(f, text);
      show('L_CLEAR', action !== 'reset');
      show('CLEAR', action !== 'reset');
      break;
    }
  }
  if (block instanceof Blockly.BlockSvg && block.rendered) block.queueRender();
}

/** Registers the NXT blocks, again when the interface language has changed. */
export function defineBlocks(): void {
  if (definedFor === language()) return;
  definedFor = language();
  if (!extensionsDefined) {
    extensionsDefined = true;
    Blockly.Extensions.register('nxt_visibility', function (this: Blockly.Block) {
      updateVisibility(this);
      this.setOnChange(() => updateVisibility(this));
    });
    Blockly.Extensions.register('nxt_fields', function (this: Blockly.Block) {
      updateFields(this);
      this.setOnChange(() => updateFields(this));
    });
  }
  const cond = (n: number) => conditionArgs(n);
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'nxt_start',
      message0: t('start %1'),
      args0: [{ type: 'field_label_serializable', name: 'LANE', text: t('main beam') }],
      nextStatement: null,
      colour: COLOR.flow,
      tooltip: t('Program start. Each start block is a beam; extra ones run at the same time.'),
      hat: 'cap',
    },
    {
      type: 'nxt_myblock_start',
      message0: t('My Block'),
      nextStatement: null,
      colour: COLOR.custom,
      hat: 'cap',
    },
    {
      type: 'nxt_move',
      message0: t('move %1 %2 %3 %4 %5 %6 %7 %8 then %9'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'PORTS',
          options: dd(PORT_SET_NAMES.map((p) => [p, p] as const)),
        },
        { type: 'field_dropdown', name: 'DIRECTION', options: DIRECTION },
        { type: 'field_label', name: 'L_STEERING', text: t('steering') },
        { type: 'field_number', name: 'STEERING', value: 0, min: -100, max: 100 },
        { type: 'field_label', name: 'L_POWER', text: t('power') },
        { type: 'field_number', name: 'POWER', value: 75, min: 0, max: 100 },
        { type: 'field_number', name: 'VALUE', value: 1, min: 0 },
        { type: 'field_dropdown', name: 'UNIT', options: UNIT },
        { type: 'field_dropdown', name: 'NEXT', options: NEXT },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.action,
      extensions: ['nxt_fields'],
      tooltip: t('Drives two motors together.'),
    },
    {
      type: 'nxt_motor',
      message0: t('motor %1 %2 %3 %4 %5 %6 %7 %8 then %9'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'PORT',
          options: dd([
            [mark('A'), 'A'],
            [mark('B'), 'B'],
            [mark('C'), 'C'],
          ]),
        },
        { type: 'field_dropdown', name: 'DIRECTION', options: DIRECTION },
        { type: 'field_label', name: 'L_POWER', text: t('power') },
        { type: 'field_number', name: 'POWER', value: 75, min: 0, max: 100 },
        { type: 'field_number', name: 'VALUE', value: 1, min: 0 },
        { type: 'field_dropdown', name: 'UNIT', options: UNIT },
        { type: 'field_label', name: 'L_WAIT', text: t('wait') },
        { type: 'field_checkbox', name: 'WAIT', checked: true },
        { type: 'field_dropdown', name: 'NEXT', options: NEXT },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.action,
      extensions: ['nxt_fields'],
    },
    {
      type: 'nxt_sound',
      message0: t('sound %1 %2 %3 %4 %5 %6 %7 %8 %9 %10 %11'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'ACTION',
          options: dd([
            [mark('tone'), 'tone'],
            [mark('file'), 'file'],
            [mark('stop'), 'stop'],
          ]),
        },
        { type: 'field_number', name: 'FREQ', value: 440, min: 100, max: 14000 },
        { type: 'field_label', name: 'L_HZ', text: t('Hz') },
        { type: 'field_input', name: 'FILE', text: 'Good Job' },
        { type: 'field_label', name: 'L_FOR', text: t('for') },
        { type: 'field_number', name: 'SECONDS', value: 0.5, min: 0 },
        { type: 'field_label', name: 'L_S', text: t('s') },
        { type: 'field_label', name: 'L_VOLUME', text: t('volume') },
        { type: 'field_number', name: 'VOLUME', value: 75, min: 0, max: 100 },
        { type: 'field_label', name: 'L_WAIT', text: t('wait') },
        { type: 'field_checkbox', name: 'WAIT', checked: true },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: '#a3c425',
      extensions: ['nxt_fields'],
    },
    {
      type: 'nxt_display',
      message0: t('display %1 %2 %3 %4 %5 %6 %7 %8'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'ACTION',
          options: dd([
            [mark('text'), 'text'],
            [mark('image'), 'image'],
            [mark('reset'), 'reset'],
          ]),
        },
        { type: 'field_input', name: 'TEXT', text: 'Hello' },
        { type: 'field_label', name: 'L_AT', text: t('at x') },
        { type: 'field_number', name: 'X', value: 0, min: 0, max: 99 },
        { type: 'field_label', name: 'L_LINE', text: t('line') },
        { type: 'field_number', name: 'LINE', value: 4, min: 1, max: 8 },
        { type: 'field_label', name: 'L_CLEAR', text: t('clear') },
        { type: 'field_checkbox', name: 'CLEAR', checked: true },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.action,
      extensions: ['nxt_fields'],
    },
    {
      type: 'nxt_wait_time',
      message0: t('wait %1 s'),
      args0: [{ type: 'field_number', name: 'SECONDS', value: 1, min: 0 }],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.flow,
    },
    {
      type: 'nxt_wait_until',
      message0: t('wait until {condition}', { condition: cond(1).text }),
      args0: cond(1).args,
      extensions: ['nxt_visibility'],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.sensor,
      tooltip: t('Touch and buttons use the action; the others compare their value.'),
    },
    {
      type: 'nxt_loop',
      message0: t('repeat %1 %2 %3 %4 %5 {condition}', { condition: cond(6).text }),
      args0: [
        {
          type: 'field_dropdown',
          name: 'MODE',
          options: dd([
            [mark('forever'), 'forever'],
            [mark('count'), 'count'],
            [mark('time'), 'time'],
            [mark('until'), 'sensor'],
          ]),
        },
        { type: 'field_number', name: 'COUNT', value: 4, min: 0 },
        { type: 'field_label', name: 'L_TIMES', text: t('times') },
        { type: 'field_number', name: 'SECONDS', value: 5, min: 0 },
        { type: 'field_label', name: 'L_S', text: t('s') },
        ...cond(6).args,
      ],
      extensions: ['nxt_visibility'],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'DO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.flow,
    },
    {
      type: 'nxt_switch',
      message0: t('if {condition}', { condition: cond(1).text }),
      args0: cond(1).args,
      extensions: ['nxt_visibility'],
      message1: '%1',
      args1: [{ type: 'input_statement', name: 'YES' }],
      message2: 'else %1',
      args2: [{ type: 'input_statement', name: 'NO' }],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.flow,
    },
    { type: 'nxt_stop', message0: t('stop program'), previousStatement: null, colour: COLOR.flow },
    {
      type: 'nxt_reset_rotation',
      message0: t('reset rotation of motor %1'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'PORT',
          options: dd([
            [mark('A'), 'A'],
            [mark('B'), 'B'],
            [mark('C'), 'C'],
          ]),
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.sensor,
    },
    {
      type: 'nxt_reset_timer',
      message0: t('reset timer %1'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'TIMER',
          options: dd([
            ['1', '1'],
            ['2', '2'],
            ['3', '3'],
          ]),
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.sensor,
    },
    {
      type: 'nxt_color_lamp',
      message0: t('color lamp on port %1 on %2 %3'),
      args0: [
        {
          type: 'field_dropdown',
          name: 'PORT',
          options: dd([
            ['1', '1'],
            ['2', '2'],
            ['3', '3'],
            ['4', '4'],
          ]),
        },
        { type: 'field_checkbox', name: 'ON', checked: true },
        {
          type: 'field_dropdown',
          name: 'COLOR',
          options: dd([
            [mark('red'), 'red'],
            [mark('green'), 'green'],
            [mark('blue'), 'blue'],
          ]),
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.action,
    },
    {
      type: 'nxt_variable',
      message0: t('variable %1 %2 %3'),
      args0: [
        { type: 'field_input', name: 'NAME', text: 'Number 1' },
        {
          type: 'field_dropdown',
          name: 'ACTION',
          options: dd([
            [mark('set to'), 'set'],
            [mark('change by'), 'change'],
          ]),
        },
        { type: 'field_number', name: 'VALUE', value: 0 },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.data,
    },
    {
      type: 'nxt_classic',
      message0: '%1',
      args0: [{ type: 'field_label_serializable', name: 'LABEL', text: t('block') }],
      previousStatement: null,
      nextStatement: null,
      colour: COLOR.classic,
      tooltip: t('Edit this block’s settings below, or in classic view (its data wires too).'),
    },
  ]);
}

/** Toolbox by category. */
export const TOOLBOX: Blockly.utils.toolbox.ToolboxDefinition = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Action',
      colour: COLOR.action,
      contents: ['nxt_move', 'nxt_motor', 'nxt_sound', 'nxt_display', 'nxt_color_lamp'].map(
        (type) => ({ kind: 'block', type }),
      ),
    },
    {
      kind: 'category',
      name: 'Flow',
      colour: COLOR.flow,
      contents: [
        'nxt_start',
        'nxt_wait_time',
        'nxt_wait_until',
        'nxt_loop',
        'nxt_switch',
        'nxt_stop',
      ].map((type) => ({ kind: 'block', type })),
    },
    {
      kind: 'category',
      name: 'Sensor',
      colour: COLOR.sensor,
      contents: ['nxt_reset_rotation', 'nxt_reset_timer'].map((type) => ({ kind: 'block', type })),
    },
    {
      kind: 'category',
      name: 'Data',
      colour: COLOR.data,
      contents: [{ kind: 'block', type: 'nxt_variable' }],
    },
  ],
};

/** Light and dark themes matching the app. */
export function theme(dark: boolean): Blockly.Theme {
  return Blockly.Theme.defineTheme(dark ? 'nxt-dark' : 'nxt-light', {
    name: dark ? 'nxt-dark' : 'nxt-light',
    base: Blockly.Themes.Classic,
    componentStyles: dark
      ? {
          workspaceBackgroundColour: '#1f2125',
          toolboxBackgroundColour: '#2b2d31',
          toolboxForegroundColour: '#e4e6ea',
          flyoutBackgroundColour: '#34373c',
          flyoutForegroundColour: '#e4e6ea',
          flyoutOpacity: 1,
          scrollbarColour: '#5a5e66',
          insertionMarkerColour: '#ffffff',
          insertionMarkerOpacity: 0.3,
          cursorColour: '#d0d0d0',
        }
      : {
          workspaceBackgroundColour: '#f8f7f1',
          toolboxBackgroundColour: '#ece9d8',
          flyoutBackgroundColour: '#dcd9cb',
          flyoutOpacity: 1,
        },
  });
}

export { Blockly };

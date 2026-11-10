import type { Block, Condition, Duration } from '@nxt/blocks';
import { t } from './i18n';

/** Port letters/numbers shown in a block's top-right corner. */
export function portsLabel(block: Block): string {
  switch (block.kind) {
    case 'move':
      return [...block.ports].sort().reverse().join(' ');
    case 'motor':
    case 'resetRotation':
      return block.port;
    case 'wait':
      return block.control.type === 'sensor' ? conditionPort(block.control.condition) : '';
    case 'loop':
      return block.control.type === 'sensor' ? conditionPort(block.control.condition) : '';
    case 'switch':
    case 'sensor':
      return conditionPort(block.condition);
    case 'colorLamp':
      return String(block.port);
    default:
      return '';
  }
}

function conditionPort(c: Condition): string {
  return 'port' in c ? String(c.port) : '';
}

function durationText(d: Duration): string {
  switch (d.unit) {
    case 'unlimited':
      return '∞';
    case 'degrees':
      return `${d.value}°`;
    case 'rotations':
      return `${d.value} ${t('rot')}`;
    case 'seconds':
      return `${d.value} s`;
  }
}

/** Short description of a condition, e.g. "< 25 cm". */
export function conditionText(c: Condition): string {
  switch (c.source) {
    case 'touch':
      return t(c.action);
    case 'light':
    case 'sound':
      return `${c.compare} ${c.value}%`;
    case 'ultrasonic':
      return `${c.compare} ${c.value} ${c.unit}`;
    case 'rotation':
      return `${c.compare} ${c.value}${c.unit === 'degrees' ? '°' : ' ' + t('rot')}`;
    case 'timer':
      return `T${c.timer ?? 1} ${c.compare} ${c.seconds} s`;
    case 'color':
      return c.mode === 'light'
        ? `${t(c.lamp)} ${c.compare} ${c.value}%`
        : `${c.inside ? '' : t('not') + ' '}${t(c.from)}${c.to !== c.from ? `–${t(c.to)}` : ''}`;
    case 'value':
      return c.valueType === 'text' ? t('text') : t('number');
    case 'button':
      return `${t(c.button)} ${t(c.action)}`;
    case 'variable':
      return `${c.name} ${c.compare} ${c.value}`;
    case 'logic':
      return t('wired');
  }
}

const ARROW = { forward: '▲', backward: '▼', stop: '■' } as const;

/** The little summary along the bottom of a block. */
export function blockSummary(block: Block): string {
  switch (block.kind) {
    case 'move':
      return block.direction === 'stop'
        ? `■ ${t(block.nextAction)}`
        : `${ARROW[block.direction]} ${block.power}  ${durationText(block.duration)}`;
    case 'motor':
      return block.direction === 'stop'
        ? `■ ${t(block.nextAction)}`
        : `${ARROW[block.direction]} ${block.power}  ${durationText(block.duration)}`;
    case 'sound':
      if (block.action === 'stop') return `■ ${t('stop')}`;
      return block.action === 'tone' ? `♪ ${block.frequency} Hz` : `♪ ${block.file}`;
    case 'display':
      if (block.action === 'reset') return t('reset');
      if (block.action === 'image') return `▣ ${block.image ?? ''}`;
      if (block.action === 'drawing') return `✎ ${t(block.shape ?? 'line')}`;
      return block.action === 'text' ? `"${block.text}"` : `# ${block.variable}`;
    case 'wait':
      return block.control.type === 'time'
        ? `${block.control.seconds} s`
        : conditionText(block.control.condition);
    case 'stop':
      return t('end');
    case 'resetRotation':
    case 'resetTimer':
      return t('reset');
    case 'variable':
      if (block.action === 'read') return block.name;
      return block.action === 'set' ? `= ${block.value}` : `+= ${block.value}`;
    case 'myBlock':
      return '';
    case 'myBlockParam':
      return `${block.direction === 'in' ? t('in') : t('out')}: ${block.name}`;
    case 'file':
      return `${t(block.action)} ${block.file}`;
    case 'sendMessage':
      return `→ ${block.connection} ✉${block.mailbox}`;
    case 'receiveMessage':
      return `✉${block.mailbox} ${t(block.type)}`;
    case 'constant':
      return block.valueType === 'logic'
        ? t(String(block.logic))
        : block.valueType === 'text'
          ? `"${block.text}"`
          : String(block.number);
    case 'colorLamp':
      return block.on ? `● ${t(block.color)}` : t('off');
    case 'sensor':
      return 'port' in block.condition
        ? t('port {port}', { port: block.condition.port })
        : conditionText(block.condition);
    case 'math':
    case 'compare':
      return `A ${block.op} B`;
    case 'logic':
      return t(block.op);
    case 'range':
      return `${block.low}–${block.high}`;
    case 'random':
      return `${block.min}–${block.max}`;
    case 'numberToText':
      return '# → T';
    case 'text':
      return 'A+B+C';
    default:
      return '';
  }
}

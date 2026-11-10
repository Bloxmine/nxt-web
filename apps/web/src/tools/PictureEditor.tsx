import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useBrick } from '../brick/BrickContext';
import { friendlyError } from '../brick/errors';
import { Dialog } from '../components/Dialog';
import { iconUrl } from '../lib/icons';
import { rememberMedia } from '../lib/media';
import { brickFileName, imageToRic, pickFile, saveFile } from './convert';
import * as pic from './picture';
import { t, mark } from '../lib/i18n';

type Tool = 'pencil' | 'eraser' | 'line' | 'rect' | 'box' | 'ellipse' | 'fill' | 'text';

const TOOLS: [Tool, string, string][] = [
  ['pencil', 'pencil', mark('Pencil')],
  ['eraser', 'draw_eraser', mark('Eraser')],
  ['line', 'draw_line', mark('Line')],
  ['rect', 'shape_square', mark('Rectangle')],
  ['box', 'draw_points', mark('Filled rectangle')],
  ['ellipse', 'draw_ellipse', mark('Ellipse')],
  ['fill', 'paintcan', mark('Fill')],
  ['text', 'text_large_cap', mark('Text (in the brick’s font)')],
];

/** Screen pixels per picture pixel. */
const ZOOM = 6;

/**
 * Tools → Picture editor: draw a black-and-white picture for the brick's screen (up to
 * 100 × 64) and save it as an .ric file for the Display block.
 */
export function PictureEditor({ onClose }: { onClose(): void }) {
  const brick = useBrick();
  const [bitmap, setBitmap] = useState(() => pic.blank());
  const [history, setHistory] = useState<pic.Bitmap[]>([]);
  const [tool, setTool] = useState<Tool>('pencil');
  const [label, setLabel] = useState('Hello');
  const [name, setName] = useState('My picture');
  const [grid, setGrid] = useState(true);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  /** While drawing: the picture before the stroke, where it started and the last point. */
  const stroke = useRef<{
    base: pic.Bitmap;
    from: [number, number];
    last: [number, number];
  } | null>(null);

  const change = (next: pic.Bitmap) => {
    setHistory((h) => [...h.slice(-49), bitmap]);
    setBitmap(next);
  };
  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    setBitmap(previous);
  };

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const { width, height, pixels } = bitmap;
    ctx.fillStyle = '#b8cc94';
    ctx.fillRect(0, 0, width * ZOOM, height * ZOOM);
    ctx.fillStyle = '#26321a';
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixels[y * width + x]) ctx.fillRect(x * ZOOM, y * ZOOM, ZOOM, ZOOM);
      }
    }
    if (grid) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 1; x < width; x++) {
        ctx.moveTo(x * ZOOM + 0.5, 0);
        ctx.lineTo(x * ZOOM + 0.5, height * ZOOM);
      }
      for (let y = 1; y < height; y++) {
        ctx.moveTo(0, y * ZOOM + 0.5);
        ctx.lineTo(width * ZOOM, y * ZOOM + 0.5);
      }
      ctx.stroke();
    }
  }, [bitmap, grid]);

  const at = (e: { clientX: number; clientY: number }): [number, number] => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - r.left) * c.width) / r.width / ZOOM),
      Math.floor(((e.clientY - r.top) * c.height) / r.height / ZOOM),
    ];
  };

  /** The picture with the current stroke from `from` to `to` drawn on `base`. */
  const paint = (
    base: pic.Bitmap,
    from: [number, number],
    last: [number, number],
    to: [number, number],
  ) => {
    const b = pic.copy(base);
    const on = tool !== 'eraser';
    switch (tool) {
      case 'pencil':
      case 'eraser':
        pic.line(b, last[0], last[1], to[0], to[1], on);
        break;
      case 'line':
        pic.line(b, from[0], from[1], to[0], to[1], true);
        break;
      case 'rect':
      case 'box':
        pic.rect(b, from[0], from[1], to[0], to[1], tool === 'box', true);
        break;
      case 'ellipse':
        pic.ellipse(b, from[0], from[1], to[0], to[1], true);
        break;
      case 'fill':
        pic.flood(b, to[0], to[1], !pic.get(b, to[0], to[1]));
        break;
      case 'text':
        pic.text(b, to[0], to[1], label, true);
        break;
    }
    return b;
  };

  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const p = at(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    setMessage(null);
    if (tool === 'fill' || tool === 'text') {
      change(paint(bitmap, p, p, p));
      return;
    }
    stroke.current = { base: bitmap, from: p, last: p };
    setHistory((h) => [...h.slice(-49), bitmap]);
    setBitmap(paint(bitmap, p, p, p));
  };

  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = stroke.current;
    if (!s) return;
    const p = at(e);
    if (tool === 'pencil' || tool === 'eraser') {
      // Freehand strokes add to the picture; shapes are redrawn from the base each time.
      const last = s.last;
      setBitmap((b) => paint(b, s.from, last, p));
      s.last = p;
    } else {
      setBitmap(paint(s.base, s.from, s.last, p));
    }
  };

  const up = () => {
    stroke.current = null;
  };

  const fileName = brickFileName(name, 'ric');
  const bytes = () => pic.toRic(bitmap);

  const open = async () => {
    const file = await pickFile('.ric,image/*');
    if (file) await load(file);
  };

  async function load(file: File) {
    try {
      if (/\.ric$/i.test(file.name)) {
        change(pic.fromRic(new Uint8Array(await file.arrayBuffer())));
      } else {
        const image = await imageToRic(file);
        change({
          width: image.width,
          height: image.height,
          pixels: Uint8Array.from(image.preview, (p) => (p ? 1 : 0)),
        });
      }
      setName(file.name.replace(/\.[^.]*$/, '').slice(0, 15));
      setMessage(null);
    } catch (e) {
      setMessage({
        error: true,
        text: e instanceof Error ? e.message : t('This file is not a picture.'),
      });
    }
  }

  const upload = async () => {
    if (!brick.client) return;
    try {
      const data = bytes();
      await brick.client.uploadFile(fileName, data);
      void rememberMedia(fileName, data);
      setMessage({
        error: false,
        text: t('{fileName} is on the brick. Pick it in a Display block.', { fileName: fileName }),
      });
    } catch (e) {
      setMessage({ error: true, text: friendlyError(e) ?? String(e) });
    }
  };

  /** Width or height box: applied on Enter or when leaving it, not on every keystroke. */
  const size = (key: 'width' | 'height', max: number) => {
    const apply = (input: HTMLInputElement) => {
      const v = Math.round(input.valueAsNumber);
      if (!(v >= 1 && v <= max)) {
        input.value = String(bitmap[key]);
        return;
      }
      if (v === bitmap[key]) return;
      change(
        pic.resize(
          bitmap,
          key === 'width' ? v : bitmap.width,
          key === 'height' ? v : bitmap.height,
        ),
      );
    };
    return (
      <input
        key={`${key}-${bitmap[key]}`}
        className="num-input"
        type="number"
        min={1}
        max={max}
        defaultValue={bitmap[key]}
        aria-label={key === 'width' ? t('Width') : t('Height')}
        onBlur={(e) => apply(e.currentTarget)}
        onKeyDown={(e) => e.key === 'Enter' && apply(e.currentTarget)}
      />
    );
  };

  return (
    <Dialog
      title={t('Picture editor')}
      icon="picture_edit"
      width={860}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn"
            style={{ marginRight: 'auto' }}
            onClick={() => void open()}
          >
            {t('Open…')}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const data = bytes();
              saveFile(fileName, data);
              void rememberMedia(fileName, data);
            }}
          >
            {t('Save .ric…')}
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={!brick.client}
            title={brick.client ? undefined : t('Connect a brick first')}
            onClick={() => void upload()}
          >
            <img src={iconUrl('page_white_put')} alt="" /> {t('Send to brick')}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            {t('Close')}
          </button>
        </>
      }
    >
      <div
        className="picture-editor"
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            undo();
          }
        }}
      >
        <div className="mat-tools" role="toolbar" aria-label={t('Drawing tools')}>
          {TOOLS.map(([key, icon, title]) => (
            <button
              key={key}
              type="button"
              className={`tool-btn ${tool === key ? 'pressed' : ''}`}
              aria-pressed={tool === key}
              title={t(title)}
              aria-label={t(title)}
              onClick={() => setTool(key)}
            >
              <img src={iconUrl(icon)} alt="" />
            </button>
          ))}
          <span className="tool-sep" />
          <button
            type="button"
            className="tool-btn"
            title={t('Undo (Ctrl+Z)')}
            aria-label={t('Undo')}
            disabled={history.length === 0}
            onClick={undo}
          >
            <img src={iconUrl('arrow_undo')} alt="" />
          </button>
        </div>
        <div className="picture-canvas">
          <canvas
            ref={canvas}
            width={bitmap.width * ZOOM}
            height={bitmap.height * ZOOM}
            tabIndex={0}
            aria-label={t('Picture, {width} by {height} pixels', {
              width: bitmap.width,
              height: bitmap.height,
            })}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          />
        </div>
        <div className="mat-props">
          <label className="robot-field">
            {t('Name')}
            <input
              className="text-input"
              value={name}
              maxLength={15}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="robot-field">
            {t('Size')} {size('width', 100)} × {size('height', 64)}
          </label>
          {tool === 'text' && (
            <label className="robot-field">
              {t('Text')}
              <input
                className="text-input"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </label>
          )}
          <div className="log-setup">
            <button
              type="button"
              className="btn"
              style={{ minWidth: 0 }}
              onClick={() => change(pic.invert(bitmap))}
            >
              {t('Invert')}
            </button>
            <button
              type="button"
              className="btn"
              style={{ minWidth: 0 }}
              title={t('Flip left to right')}
              onClick={() => change(pic.flip(bitmap, 'horizontal'))}
            >
              <img src={iconUrl('shape_flip_horizontal')} alt={t('Flip left to right')} />
            </button>
            <button
              type="button"
              className="btn"
              style={{ minWidth: 0 }}
              title={t('Flip upside down')}
              onClick={() => change(pic.flip(bitmap, 'vertical'))}
            >
              <img src={iconUrl('shape_flip_vertical')} alt={t('Flip upside down')} />
            </button>
            <button
              type="button"
              className="btn"
              style={{ minWidth: 0 }}
              onClick={() => change(pic.blank(bitmap.width, bitmap.height))}
            >
              {t('Clear')}
            </button>
          </div>
          <label className="robot-field">
            <input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} />
            {t('Show grid')}
          </label>
          <p className="sim-muted">
            {fileName} ·{' '}
            {t(
              '{bytes} bytes. Open a photo or drawing to turn it into black and white, or an .ric file from the brick.',
              { bytes: bytes().length },
            )}
          </p>
          {message && (
            <p className={`notice ${message.error ? 'error' : ''}`} role="status">
              {message.text}
            </p>
          )}
        </div>
      </div>
    </Dialog>
  );
}

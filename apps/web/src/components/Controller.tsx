import { iconUrl } from '../lib/icons';
import { t } from '../lib/i18n';

interface Props {
  connected: boolean;
  onNxtWindow(): void;
  onSimulate(): void;
  onDownload(): void;
  onRun(): void;
  onStop(): void;
  onConnect(): void;
}

/** The download/run/stop cluster in the bottom-right corner of the canvas. */
export function Controller({
  connected,
  onNxtWindow,
  onSimulate,
  onDownload,
  onRun,
  onStop,
  onConnect,
}: Props) {
  return (
    <div className="controller" role="group" aria-label={t('Brick controller')}>
      <button
        type="button"
        className="ctl-btn"
        title={t('NXT window')}
        aria-label={t('NXT window')}
        onClick={onNxtWindow}
      >
        <img src={iconUrl('monitor_window')} alt="" />
      </button>
      <button
        type="button"
        className="ctl-btn run"
        title={t('Download and run')}
        aria-label={t('Download and run')}
        onClick={onRun}
      >
        <svg width="26" height="28" viewBox="0 0 26 28" aria-hidden="true">
          <path
            d="M5 3.5 Q3 2.3 3 4.6 V23.4 Q3 25.7 5 24.5 L22.5 15.2 Q24.4 14 22.5 12.8 Z"
            fill="#fff"
            stroke="#c25e00"
            strokeWidth="1.5"
          />
        </svg>
      </button>
      <button
        type="button"
        className="ctl-btn"
        title={t('Download')}
        aria-label={t('Download')}
        onClick={onDownload}
      >
        <img src={iconUrl('download')} alt="" />
      </button>
      <button
        type="button"
        className="ctl-btn"
        title={connected ? t('Connected') : t('Connect to brick')}
        aria-label={t('Connect to brick')}
        onClick={onConnect}
      >
        <img src={iconUrl(connected ? 'connect' : 'disconnect')} alt="" />
      </button>
      <button
        type="button"
        className="ctl-btn"
        title={t('Stop')}
        aria-label={t('Stop')}
        disabled={!connected}
        onClick={onStop}
        style={{ gridColumn: 3, gridRow: 2 }}
      >
        <img src={iconUrl('control_stop')} alt="" />
      </button>
      <button
        type="button"
        title={t('Run in the simulator (F5)')}
        aria-label={t('Run in the simulator')}
        onClick={onSimulate}
        className="ctl-btn sim"
      >
        <img src={iconUrl('car')} alt="" /> {t('Simulate')}
      </button>
    </div>
  );
}

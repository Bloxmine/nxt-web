import { useBrick } from '../brick/BrickContext';
import { checkBrowserSupport } from '../lib/browserSupport';
import { iconUrl } from '../lib/icons';
import { downloadUdevRule, isLinux } from '../lib/udev';
import { t, tx } from '../lib/i18n';

const support = checkBrowserSupport(navigator);

/** "No brick connected" with the connect buttons right there. */
export function ConnectPrompt({ message }: { message: string }) {
  const brick = useBrick();
  const busy = brick.state === 'connecting';
  return (
    <div className="connect-prompt">
      <p>{message}</p>
      <div className="log-setup">
        <button
          type="button"
          className="btn primary"
          disabled={!support.usb || busy}
          onClick={() => void brick.connectUsb()}
        >
          <img src={iconUrl('connect')} alt="" /> {t('Connect via USB')}
        </button>
        <button
          type="button"
          className="btn"
          disabled={!support.serial || busy}
          onClick={() => void brick.connectBluetooth()}
        >
          <img src={iconUrl('bluetooth')} alt="" /> {t('Bluetooth')}
        </button>
      </div>
      {isLinux() && (
        <p className="udev-hint">
          {tx(
            'On Linux, the first time: {link} (Help → Linux USB setup shows how to install it).',
            {
              link: (
                <button type="button" className="guide-link" onClick={downloadUdevRule}>
                  {t('download the USB permission rule')}
                </button>
              ),
            },
          )}
        </p>
      )}
    </div>
  );
}

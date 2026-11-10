import type { Program } from '@nxt/blocks';
import { useEffect, useState } from 'react';
import { iconUrl } from '../lib/icons';
import { shareLink } from '../lib/share';
import { Dialog } from './Dialog';
import { t, tx } from '../lib/i18n';

/** File → Share link: a link that opens this program, to send to someone. */
export function ShareDialog({ program, onClose }: { program: Program; onClose(): void }) {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    void shareLink(program, window.location.origin + window.location.pathname).then(
      (l) => live && setLink(l),
    );
    return () => {
      live = false;
    };
  }, [program]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog
      title={t('Share this program')}
      icon="transmit"
      width={540}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="btn primary"
            disabled={!link}
            onClick={() => void copy()}
          >
            <img src={iconUrl(copied ? 'tick' : 'page_copy')} alt="" />
            {copied ? t('Copied') : t('Copy link')}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            {t('Close')}
          </button>
        </>
      }
    >
      <p style={{ marginTop: 0 }}>
        {tx(
          'Anyone who opens this link gets a copy of {name} in NXT Web Studio. The program is inside the link itself; nothing is uploaded.',
          { name: <strong>{program.name}</strong> },
        )}
      </p>
      <textarea
        className="text-input share-link"
        readOnly
        rows={4}
        aria-label={t('Share link')}
        value={link ?? t('Making the link…')}
        onFocus={(e) => e.currentTarget.select()}
      />
      <p className="sim-muted">
        {link && t('{count} characters.', { count: link.length.toLocaleString() }) + ' '}
        {t(
          'Pictures and sounds the program uses are not in the link: send those files along (Tools → Files on the brick) or make them again.',
        )}
      </p>
    </Dialog>
  );
}

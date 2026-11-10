import type { DocTab } from '../editor/useDocuments';
import { iconUrl } from '../lib/icons';
import { t } from '../lib/i18n';

/** Tabs for the programs that are open, with a button for a new one. */
export function DocumentTabs({
  tabs,
  onSwitch,
  onClose,
  onNew,
  onRename,
}: {
  tabs: DocTab[];
  onSwitch(id: string): void;
  onClose(id: string): void;
  onNew(): void;
  /** Renames the active program (double-click its tab). */
  onRename(): void;
}) {
  return (
    <div className="doc-tabs" role="tablist" aria-label={t('Open programs')}>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tab"
          aria-selected={tab.active}
          tabIndex={0}
          className={`doc-tab ${tab.active ? 'active' : ''}`}
          title={
            tab.dirty
              ? t('{name} (not saved to a file). Double-click to rename.', { name: tab.name })
              : t('{name}. Double-click to rename.', { name: tab.name })
          }
          onClick={() => onSwitch(tab.id)}
          onDoubleClick={() => tab.active && onRename()}
          onKeyDown={(e) => e.key === 'Enter' && onSwitch(tab.id)}
          onAuxClick={(e) => e.button === 1 && onClose(tab.id)}
        >
          <img src={iconUrl('brick')} alt="" />
          <span>
            {tab.name}
            {tab.dirty ? '*' : ''}
          </span>
          <button
            type="button"
            className="close"
            aria-label={t('Close {name}', { name: tab.name })}
            onClick={(e) => {
              e.stopPropagation();
              onClose(tab.id);
            }}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="doc-tab-new"
        title={t('New program')}
        aria-label={t('New program')}
        onClick={onNew}
      >
        +
      </button>
    </div>
  );
}

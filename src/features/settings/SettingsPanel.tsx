import { useSettingsStore } from '../../state/settings-store';
import { FORMAT_LABELS, QUALITY_LABELS } from '../../constants';
import type { DownloadFormat, DownloadQuality } from '../../types';

export function SettingsPanel() {
  const defaultFormat = useSettingsStore((s) => s.defaultFormat);
  const defaultQuality = useSettingsStore((s) => s.defaultQuality);
  const setDefaultFormat = useSettingsStore((s) => s.setDefaultFormat);
  const setDefaultQuality = useSettingsStore((s) => s.setDefaultQuality);

  return (
    <div className="w-full max-w-md mx-auto py-8">
      <h2 className="text-lg font-semibold text-white mb-6">Settings</h2>

      <div className="space-y-5">
        <div>
          <label className="block text-xs text-slate-400 mb-1.5">Default Format</label>
          <select
            value={defaultFormat}
            onChange={(e) => setDefaultFormat(e.target.value as DownloadFormat)}
            className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
          >
            {Object.entries(FORMAT_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5">Default Quality</label>
          <select
            value={defaultQuality}
            onChange={(e) => setDefaultQuality(e.target.value as DownloadQuality)}
            className="w-full bg-surface-800 border border-surface-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
          >
            {Object.entries(QUALITY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

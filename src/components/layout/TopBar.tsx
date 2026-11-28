import { Download, Library, Settings } from 'lucide-react';
import { Button } from '../ui/Button';
import type { Tab } from '../../types';

interface TopBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function TopBar({ activeTab, onTabChange }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-surface-900 via-surface-900 to-surface-850 border-b border-surface-700 shrink-0 gap-2">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-600/20">
          <Download className="w-4.5 h-4.5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-sm text-white tracking-tight leading-tight">
            me<span className="text-brand-400">YouTube</span>Downloader
          </span>
          <span className="text-[10px] text-slate-500 leading-tight hidden sm:block">
            Download YouTube videos and audio
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant={activeTab === 'download' ? 'primary' : 'ghost'}
          size="sm"
          icon={<Download className="w-4 h-4" />}
          aria-label="Download"
          onClick={() => onTabChange('download')}
        >
          <span className="hidden sm:inline">Download</span>
        </Button>

        <Button
          variant={activeTab === 'library' ? 'primary' : 'ghost'}
          size="sm"
          icon={<Library className="w-4 h-4" />}
          aria-label="Library"
          onClick={() => onTabChange('library')}
        >
          <span className="hidden sm:inline">Library</span>
        </Button>

        <div className="w-px h-5 bg-surface-700 mx-0.5 hidden sm:block" />

        <Button
          variant={activeTab === 'settings' ? 'primary' : 'ghost'}
          size="sm"
          icon={<Settings className="w-4 h-4" />}
          title="Settings"
          aria-label="Settings"
          aria-current={activeTab === 'settings' ? 'page' : undefined}
          onClick={() => onTabChange('settings')}
        />
      </div>
    </header>
  );
}

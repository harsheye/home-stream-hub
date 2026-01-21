import { cn } from '@/lib/utils';
import { ServerIcon, NetworkIcon, FilmIcon, DeviceIcon, ShieldIcon } from '@/components/icons/MediaIcons';
import { Settings, Home, Search } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'devices', label: 'Devices', icon: DeviceIcon },
  { id: 'discover', label: 'Discover', icon: NetworkIcon },
  { id: 'library', label: 'Library', icon: FilmIcon },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-20 lg:w-64 glass-card border-r border-border flex flex-col z-50">
      {/* Logo */}
      <div className="p-4 lg:p-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
            <ServerIcon className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="hidden lg:block">
            <h1 className="font-bold text-lg gradient-text">MediaMesh</h1>
            <p className="text-xs text-muted-foreground">P2P Media System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 lg:p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200",
                isActive 
                  ? "bg-primary/20 text-primary border border-primary/30" 
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="hidden lg:block font-medium">{item.label}</span>
              {isActive && (
                <div className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Status */}
      <div className="p-4 lg:p-6 border-t border-border">
        <div className="glass rounded-xl p-3 lg:p-4">
          <div className="flex items-center gap-2">
            <div className="pulse-dot bg-success" />
            <span className="hidden lg:block text-sm text-muted-foreground">Server Active</span>
          </div>
          <div className="hidden lg:block mt-2">
            <p className="text-xs font-mono text-muted-foreground">Port: 8899</p>
            <p className="text-xs font-mono text-muted-foreground">ID: DEV-a91c2e</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

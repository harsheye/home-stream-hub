import { MediaDevice } from '@/types/media';
import { cn } from '@/lib/utils';
import { DeviceIcon, ShieldIcon, PlayCircleIcon } from '@/components/icons/MediaIcons';
import { Lock, Unlock, Wifi, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DeviceCardProps {
  device: MediaDevice;
  onConnect: (device: MediaDevice) => void;
  onAuthenticate: (device: MediaDevice) => void;
  onBrowse: (device: MediaDevice) => void;
}

export function DeviceCard({ device, onConnect, onAuthenticate, onBrowse }: DeviceCardProps) {
  const statusColors = {
    online: 'bg-success',
    offline: 'bg-muted-foreground',
    connecting: 'bg-warning',
  };

  return (
    <div className="device-card group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center",
            device.status === 'online' 
              ? "bg-primary/20 text-primary" 
              : "bg-muted text-muted-foreground"
          )}>
            <DeviceIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{device.name}</h3>
            <p className="text-sm font-mono text-muted-foreground">
              {device.ip}:{device.port}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={cn("pulse-dot", statusColors[device.status])} />
          {device.status === 'online' ? (
            <Wifi className="w-4 h-4 text-success" />
          ) : (
            <WifiOff className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          {device.isAuthenticated ? (
            <Unlock className="w-4 h-4 text-success" />
          ) : (
            <Lock className="w-4 h-4 text-warning" />
          )}
          <span className={device.isAuthenticated ? "text-success" : "text-warning"}>
            {device.isAuthenticated ? 'Authenticated' : 'Locked'}
          </span>
        </div>
        {device.mediaCount && (
          <span className="text-muted-foreground">
            {device.mediaCount.toLocaleString()} items
          </span>
        )}
      </div>

      <div className="flex gap-2">
        {device.status === 'offline' ? (
          <Button 
            variant="secondary" 
            size="sm" 
            className="flex-1"
            onClick={() => onConnect(device)}
          >
            Reconnect
          </Button>
        ) : device.isAuthenticated ? (
          <Button 
            variant="glow" 
            size="sm" 
            className="flex-1"
            onClick={() => onBrowse(device)}
          >
            <PlayCircleIcon className="w-4 h-4 mr-1" />
            Browse Library
          </Button>
        ) : (
          <Button 
            variant="glass" 
            size="sm" 
            className="flex-1"
            onClick={() => onAuthenticate(device)}
          >
            <ShieldIcon className="w-4 h-4 mr-1" />
            Pair Device
          </Button>
        )}
      </div>

      {/* Device ID badge */}
      <div className="mt-4 pt-4 border-t border-border/50">
        <p className="text-xs font-mono text-muted-foreground">
          Device ID: <span className="text-foreground">{device.id}</span>
        </p>
      </div>
    </div>
  );
}

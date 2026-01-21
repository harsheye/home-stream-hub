import { MediaDevice } from '@/types/media';
import { DeviceCard } from '@/components/DeviceCard';
import { Button } from '@/components/ui/button';
import { DeviceIcon, ScanIcon, NetworkIcon } from '@/components/icons/MediaIcons';
import { Plus, RefreshCw } from 'lucide-react';

interface DevicesViewProps {
  devices: MediaDevice[];
  onConnect: (device: MediaDevice) => void;
  onAuthenticate: (device: MediaDevice) => void;
  onBrowse: (device: MediaDevice) => void;
  onScan: () => void;
  isScanning: boolean;
}

export function DevicesView({ 
  devices, 
  onConnect, 
  onAuthenticate, 
  onBrowse,
  onScan,
  isScanning
}: DevicesViewProps) {
  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;
  const authCount = devices.filter(d => d.isAuthenticated).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Devices</h1>
          <p className="text-muted-foreground">
            Manage your connected media nodes
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass">
            <Plus className="w-4 h-4 mr-2" />
            Add Device
          </Button>
          <Button variant="glow" onClick={onScan} disabled={isScanning}>
            {isScanning ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ScanIcon className="w-4 h-4 mr-2" />
            )}
            Scan Network
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 rounded-full bg-success pulse-dot" />
            <span className="text-muted-foreground">Online</span>
          </div>
          <p className="text-3xl font-bold">{onlineCount}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 rounded-full bg-muted-foreground" />
            <span className="text-muted-foreground">Offline</span>
          </div>
          <p className="text-3xl font-bold">{offlineCount}</p>
        </div>
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-2">
            <NetworkIcon className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">Authenticated</span>
          </div>
          <p className="text-3xl font-bold">{authCount}</p>
        </div>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {devices.map((device, index) => (
          <div 
            key={device.id}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <DeviceCard
              device={device}
              onConnect={onConnect}
              onAuthenticate={onAuthenticate}
              onBrowse={onBrowse}
            />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {devices.length === 0 && (
        <div className="glass-card p-12 text-center">
          <DeviceIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Devices Found</h3>
          <p className="text-muted-foreground mb-6">
            Scan your network to discover media nodes or add a device manually.
          </p>
          <Button variant="glow" onClick={onScan}>
            <ScanIcon className="w-4 h-4 mr-2" />
            Start Scanning
          </Button>
        </div>
      )}
    </div>
  );
}

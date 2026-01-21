import { useState } from 'react';
import { MediaDevice } from '@/types/media';
import { DeviceCard } from '@/components/DeviceCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DeviceIcon, ScanIcon, NetworkIcon } from '@/components/icons/MediaIcons';
import { Plus, RefreshCw, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DevicesViewProps {
  devices: MediaDevice[];
  onConnect: (device: MediaDevice) => void;
  onAuthenticate: (device: MediaDevice) => void;
  onBrowse: (device: MediaDevice) => void;
  onScan: () => void;
  isScanning: boolean;
  onAddManual: (ip: string, port: number) => void;
  onSavePassword: (deviceId: string, password: string) => void;
}

export function DevicesView({ 
  devices, 
  onConnect, 
  onAuthenticate, 
  onBrowse,
  onScan,
  isScanning,
  onAddManual,
  onSavePassword
}: DevicesViewProps) {
  const [showManual, setShowManual] = useState(false);
  const [manualIp, setManualIp] = useState('');
  const [manualPort, setManualPort] = useState('8899');

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;
  const authCount = devices.filter(d => d.isAuthenticated).length;

  const handleAddManual = () => {
    if (manualIp && manualPort) {
      onAddManual(manualIp, parseInt(manualPort));
      setManualIp('');
      setManualPort('8899');
      setShowManual(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Devices & Discovery</h1>
          <p className="text-muted-foreground">
            Manage and discover media nodes on your network
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass" onClick={() => setShowManual(!showManual)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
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

      {/* Manual Add Panel */}
      {showManual && (
        <div className="glass-card p-6 animate-fade-in">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <NetworkIcon className="w-5 h-5 text-primary" />
            Add Device Manually
          </h3>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-sm text-muted-foreground mb-2 block">IP Address</label>
              <Input
                placeholder="192.168.1.10"
                value={manualIp}
                onChange={(e) => setManualIp(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="w-32">
              <label className="text-sm text-muted-foreground mb-2 block">Port</label>
              <Input
                placeholder="8899"
                value={manualPort}
                onChange={(e) => setManualPort(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="flex items-end">
              <Button variant="glow" onClick={handleAddManual}>
                Connect
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Scanning Animation */}
      {isScanning && (
        <div className="glass-card p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent scan-line" />
          <div className="flex flex-col items-center justify-center py-8">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-2 border-primary/30 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border-2 border-primary/50 flex items-center justify-center animate-pulse">
                  <Wifi className="w-8 h-8 text-primary" />
                </div>
              </div>
              <div className="absolute inset-0 w-24 h-24 rounded-full border-2 border-primary animate-ping" />
            </div>
            <p className="mt-6 text-muted-foreground">Scanning network for media nodes...</p>
            <div className="typing-dots flex gap-1 mt-2">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="w-2 h-2 rounded-full bg-primary" />
            </div>
          </div>
        </div>
      )}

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
              onSavePassword={onSavePassword}
              isAdmin={true}
            />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {devices.length === 0 && !isScanning && (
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

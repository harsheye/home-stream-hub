import { useState } from 'react';
import { MediaDevice } from '@/types/media';
import { ScanIcon, NetworkIcon } from '@/components/icons/MediaIcons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, RefreshCw, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NetworkScannerProps {
  devices: MediaDevice[];
  isScanning: boolean;
  onScan: () => void;
  onAddManual: (ip: string, port: number) => void;
  onDeviceSelect: (device: MediaDevice) => void;
}

export function NetworkScanner({ 
  devices, 
  isScanning, 
  onScan, 
  onAddManual,
  onDeviceSelect 
}: NetworkScannerProps) {
  const [showManual, setShowManual] = useState(false);
  const [manualIp, setManualIp] = useState('');
  const [manualPort, setManualPort] = useState('8899');

  const handleAddManual = () => {
    if (manualIp && manualPort) {
      onAddManual(manualIp, parseInt(manualPort));
      setManualIp('');
      setManualPort('8899');
      setShowManual(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Network Discovery</h2>
          <p className="text-muted-foreground">Scan for media nodes on your network</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="glass" 
            onClick={() => setShowManual(!showManual)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
          </Button>
          <Button 
            variant="glow" 
            onClick={onScan}
            disabled={isScanning}
          >
            {isScanning ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <ScanIcon className="w-4 h-4 mr-2" />
            )}
            {isScanning ? 'Scanning...' : 'Scan Network'}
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

      {/* Discovered Devices */}
      {!isScanning && devices.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-muted-foreground">
            Discovered Devices ({devices.length})
          </h3>
          <div className="space-y-3">
            {devices.map((device, index) => (
              <div 
                key={device.id}
                className={cn(
                  "glass-card p-4 flex items-center justify-between cursor-pointer hover:border-primary/50 transition-all",
                  "animate-fade-in"
                )}
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => onDeviceSelect(device)}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-3 h-3 rounded-full",
                    device.status === 'online' ? 'bg-success pulse-dot' : 'bg-muted-foreground'
                  )} />
                  <div>
                    <p className="font-medium">{device.name}</p>
                    <p className="text-sm font-mono text-muted-foreground">
                      {device.ip}:{device.port}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">
                    {device.id}
                  </span>
                  <Button variant="ghost" size="sm">
                    Connect
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isScanning && devices.length === 0 && (
        <div className="glass-card p-12 text-center">
          <NetworkIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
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

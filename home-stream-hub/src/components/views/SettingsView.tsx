import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ServerIcon, ShieldIcon, NetworkIcon } from '@/components/icons/MediaIcons';
import { Save, Copy, RefreshCw, Eye, EyeOff, Key, Globe, HardDrive, Radio, WifiOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DeviceSettings {
  deviceId: string;
  deviceName: string;
  serverPort: number;
  discoveryPort: number;
  autoDiscovery: boolean;
  broadcastEnabled: boolean;
  requireAuth: boolean;
  maxConnections: number;
}

export function SettingsView() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState<DeviceSettings>({
    deviceId: 'DEV-a91c2e',
    deviceName: 'My-Media-Server',
    serverPort: 8899,
    discoveryPort: 8898,
    autoDiscovery: true,
    broadcastEnabled: true,
    requireAuth: true,
    maxConnections: 10,
  });
  const [password, setPassword] = useState('');

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your server configuration has been updated.",
    });
  };

  const regenerateId = () => {
    const newId = `DEV-${Math.random().toString(36).substr(2, 6)}`;
    setSettings(prev => ({ ...prev, deviceId: newId }));
    toast({
      title: "Device ID Regenerated",
      description: "Your new Device ID has been generated.",
    });
  };

  const copyId = () => {
    navigator.clipboard.writeText(settings.deviceId);
    toast({
      title: "Copied!",
      description: "Device ID copied to clipboard.",
    });
  };

  const handlePasswordUpdate = () => {
    if (!password) {
      toast({
        title: "Password Required",
        description: "Please enter a new password.",
        variant: "destructive",
      });
      return;
    }
    // Admin can change password without previous password
    toast({
      title: "Password Updated",
      description: "Your device password has been changed.",
    });
    setPassword('');
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your media node</p>
      </div>

      {/* Server Identity */}
      <section className="glass-card p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <ServerIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Server Identity</h2>
            <p className="text-sm text-muted-foreground">Configure how this device appears on the network</p>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Device Name</label>
            <Input
              value={settings.deviceName}
              onChange={(e) => setSettings(prev => ({ ...prev, deviceName: e.target.value }))}
              placeholder="My-Media-Server"
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Device ID</label>
            <div className="flex gap-2">
              <Input
                value={settings.deviceId}
                readOnly
                className="font-mono"
              />
              <Button variant="ghost" size="icon" onClick={copyId}>
                <Copy className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={regenerateId}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This ID is used by clients to identify your device
            </p>
          </div>
        </div>
      </section>

      {/* Network Configuration */}
      <section className="glass-card p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-success/20 flex items-center justify-center">
            <NetworkIcon className="w-5 h-5 text-success" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Network Configuration</h2>
            <p className="text-sm text-muted-foreground">Ports and discovery settings</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Server Port</label>
            <Input
              type="number"
              value={settings.serverPort}
              onChange={(e) => setSettings(prev => ({ ...prev, serverPort: parseInt(e.target.value) }))}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">HTTP streaming & API</p>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">Discovery Port</label>
            <Input
              type="number"
              value={settings.discoveryPort}
              onChange={(e) => setSettings(prev => ({ ...prev, discoveryPort: parseInt(e.target.value) }))}
              className="font-mono"
            />
            <p className="text-xs text-muted-foreground">UDP broadcast for discovery</p>
          </div>
        </div>

        {/* Broadcast Toggle */}
        <div className="flex items-center justify-between py-4 border-t border-border">
          <div className="flex items-center gap-3">
            {settings.broadcastEnabled ? (
              <Radio className="w-5 h-5 text-success" />
            ) : (
              <WifiOff className="w-5 h-5 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium">Broadcast Discovery</p>
              <p className="text-sm text-muted-foreground">
                {settings.broadcastEnabled 
                  ? "Broadcasting presence to network (server mode)" 
                  : "Receive only mode - not broadcasting presence"}
              </p>
            </div>
          </div>
          <Switch
            checked={settings.broadcastEnabled}
            onCheckedChange={(checked) => setSettings(prev => ({ ...prev, broadcastEnabled: checked }))}
          />
        </div>

        <div className="flex items-center justify-between py-4 border-t border-border">
          <div>
            <p className="font-medium">Auto Discovery</p>
            <p className="text-sm text-muted-foreground">Automatically discover other devices on network</p>
          </div>
          <Switch
            checked={settings.autoDiscovery}
            onCheckedChange={(checked) => setSettings(prev => ({ ...prev, autoDiscovery: checked }))}
          />
        </div>

        <div className="flex items-center justify-between py-4 border-t border-border">
          <div>
            <p className="font-medium">Max Connections</p>
            <p className="text-sm text-muted-foreground">Maximum simultaneous client connections</p>
          </div>
          <Input
            type="number"
            value={settings.maxConnections}
            onChange={(e) => setSettings(prev => ({ ...prev, maxConnections: parseInt(e.target.value) }))}
            className="w-20 font-mono"
          />
        </div>
      </section>

      {/* Security */}
      <section className="glass-card p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
            <ShieldIcon className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Security</h2>
            <p className="text-sm text-muted-foreground">Authentication and access control</p>
          </div>
        </div>

        <div className="flex items-center justify-between py-4">
          <div>
            <p className="font-medium">Require Authentication</p>
            <p className="text-sm text-muted-foreground">Clients must pair before accessing media</p>
          </div>
          <Switch
            checked={settings.requireAuth}
            onCheckedChange={(checked) => setSettings(prev => ({ ...prev, requireAuth: checked }))}
          />
        </div>

        <div className="grid gap-2 pt-4 border-t border-border">
          <label className="text-sm font-medium flex items-center gap-2">
            <Key className="w-4 h-4" />
            Device Password (Admin)
          </label>
          <p className="text-xs text-muted-foreground mb-2">
            As admin, you can set a new password without requiring the previous one
          </p>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
            <Button variant="secondary" onClick={handlePasswordUpdate}>
              Update Password
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Passwords are stored as bcrypt hashes and never transmitted in plain text
          </p>
        </div>
      </section>

      {/* Storage */}
      <section className="glass-card p-6 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-warning/20 flex items-center justify-center">
            <HardDrive className="w-5 h-5 text-warning" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Media Library</h2>
            <p className="text-sm text-muted-foreground">Configure media scan paths</p>
          </div>
        </div>

        <div className="space-y-3">
          {['/home/user/Movies', '/home/user/TV Shows', '/home/user/Music'].map((path, index) => (
            <div key={index} className="glass rounded-lg p-3 flex items-center justify-between">
              <span className="font-mono text-sm">{path}</span>
              <Button variant="ghost" size="sm" className="text-destructive">
                Remove
              </Button>
            </div>
          ))}
          <Button variant="glass" className="w-full">
            <Globe className="w-4 h-4 mr-2" />
            Add Media Path
          </Button>
        </div>
      </section>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button variant="glow" size="lg" onClick={handleSave}>
          <Save className="w-4 h-4 mr-2" />
          Save Configuration
        </Button>
      </div>
    </div>
  );
}

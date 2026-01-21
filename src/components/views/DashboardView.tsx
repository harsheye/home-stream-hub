import { MediaDevice, MediaItem } from '@/types/media';
import { DeviceCard } from '@/components/DeviceCard';
import { MediaCard } from '@/components/MediaCard';
import { ServerIcon, NetworkIcon, FilmIcon, StreamIcon } from '@/components/icons/MediaIcons';
import { Activity, Users, HardDrive, Zap } from 'lucide-react';

interface DashboardViewProps {
  devices: MediaDevice[];
  recentMedia: MediaItem[];
  onDeviceConnect: (device: MediaDevice) => void;
  onDeviceAuth: (device: MediaDevice) => void;
  onDeviceBrowse: (device: MediaDevice) => void;
  onMediaPlay: (media: MediaItem) => void;
}

const stats = [
  { label: 'Connected Devices', value: '3', icon: NetworkIcon, color: 'text-primary' },
  { label: 'Total Media', value: '1,781', icon: FilmIcon, color: 'text-accent' },
  { label: 'Active Streams', value: '2', icon: StreamIcon, color: 'text-success' },
  { label: 'Storage Used', value: '2.4 TB', icon: HardDrive, color: 'text-warning' },
];

export function DashboardView({ 
  devices, 
  recentMedia, 
  onDeviceConnect,
  onDeviceAuth,
  onDeviceBrowse,
  onMediaPlay 
}: DashboardViewProps) {
  const onlineDevices = devices.filter(d => d.status === 'online');
  const authenticatedDevices = devices.filter(d => d.isAuthenticated);

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="relative overflow-hidden glass-card p-8 lg:p-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-radial from-primary/20 to-transparent opacity-50" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
              <ServerIcon className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold gradient-text">MediaMesh</h1>
              <p className="text-muted-foreground">Decentralized Home Media System</p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Your personal P2P media network. Every device is both a server and client, 
            creating a seamless mesh of content accessible across your home.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div 
              key={stat.label} 
              className="glass-card p-6 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <Icon className={`w-6 h-6 ${stat.color}`} />
                <Zap className="w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Connected Devices */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Connected Devices</h2>
            <p className="text-muted-foreground">
              {onlineDevices.length} online • {authenticatedDevices.length} authenticated
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {devices.map((device, index) => (
            <div 
              key={device.id} 
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <DeviceCard
                device={device}
                onConnect={onDeviceConnect}
                onAuthenticate={onDeviceAuth}
                onBrowse={onDeviceBrowse}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Recent Media */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">Recent Media</h2>
            <p className="text-muted-foreground">Latest additions from your network</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {recentMedia.slice(0, 6).map((media, index) => (
            <div 
              key={media.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <MediaCard media={media} onPlay={onMediaPlay} />
            </div>
          ))}
        </div>
      </section>

      {/* Network Architecture */}
      <section className="glass-card p-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Network Architecture
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <NetworkIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">LAN Discovery</p>
                <p className="text-sm text-muted-foreground">UDP Broadcast on port 8898</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Automatic device discovery using mDNS/UDP broadcast. 
              Nodes announce themselves every 5-10 seconds.
            </p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center">
                <ServerIcon className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="font-medium">Media Server</p>
                <p className="text-sm text-muted-foreground">HTTP on port 8899</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Each device runs a local server exposing library metadata 
              and streaming endpoints with token-based auth.
            </p>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="font-medium">Secure Pairing</p>
                <p className="text-sm text-muted-foreground">Challenge-Response Auth</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              HMAC-based authentication with bcrypt password hashing. 
              Short-lived JWT tokens for streaming sessions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

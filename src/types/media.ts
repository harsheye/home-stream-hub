export interface MediaDevice {
  id: string;
  name: string;
  ip: string;
  port: number;
  status: 'online' | 'offline' | 'connecting';
  lastSeen?: Date;
  mediaCount?: number;
  isAuthenticated?: boolean;
  savedPassword?: string; // Admin can save device passwords
}

export interface MediaItem {
  id: string;
  title: string;
  type: 'movie' | 'series' | 'music' | 'photo';
  codec?: string;
  duration?: number; // in seconds
  thumbnail?: string;
  year?: number;
  rating?: number;
  description?: string;
  deviceId: string;
  isLocal?: boolean; // true if media is on this device
  isShared?: boolean; // true if shared with network
}

export interface DeviceConfig {
  deviceId: string;
  deviceName: string;
  serverPort: number;
  discoveryPort: number;
  password?: string;
  broadcastEnabled: boolean; // Control broadcasting
}

export interface PairingRequest {
  clientId: string;
  deviceId: string;
  challenge?: string;
  response?: string;
}

export interface AuthToken {
  accessToken: string;
  expiresIn: number;
  deviceId: string;
}

export interface DiscoveryPacket {
  type: 'MEDIA_NODE_ANNOUNCE';
  deviceId: string;
  ip: string;
  port: number;
  name: string;
}

export interface MediaLibrary {
  id: string;
  name: string;
  path: string;
  mediaCount: number;
  isLocal: boolean;
}

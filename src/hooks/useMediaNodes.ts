import { useState, useCallback } from 'react';
import { MediaDevice, MediaItem, AuthToken } from '@/types/media';

// Simulated devices for demo
const DEMO_DEVICES: MediaDevice[] = [
  {
    id: 'DEV-8f29a1',
    name: 'Living-Room-PC',
    ip: '192.168.1.10',
    port: 8899,
    status: 'online',
    mediaCount: 245,
    isAuthenticated: true,
  },
  {
    id: 'DEV-b3c2d1',
    name: 'Bedroom-NAS',
    ip: '192.168.1.15',
    port: 8899,
    status: 'online',
    mediaCount: 1024,
    isAuthenticated: false,
  },
  {
    id: 'DEV-e7f4a2',
    name: 'Office-Server',
    ip: '192.168.1.20',
    port: 8899,
    status: 'offline',
    mediaCount: 512,
    isAuthenticated: false,
  },
];

const DEMO_MEDIA: MediaItem[] = [
  {
    id: 'm_001',
    title: 'Interstellar',
    type: 'movie',
    codec: 'H.265',
    duration: 10140,
    year: 2014,
    rating: 8.6,
    thumbnail: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&h=600&fit=crop',
    description: 'A team of explorers travel through a wormhole in space.',
    deviceId: 'DEV-8f29a1',
  },
  {
    id: 'm_002',
    title: 'Blade Runner 2049',
    type: 'movie',
    codec: 'H.264',
    duration: 9900,
    year: 2017,
    rating: 8.0,
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&h=600&fit=crop',
    description: 'A young blade runner discovers a long-buried secret.',
    deviceId: 'DEV-8f29a1',
  },
  {
    id: 'm_003',
    title: 'Dune',
    type: 'movie',
    codec: 'H.265',
    duration: 9300,
    year: 2021,
    rating: 8.1,
    thumbnail: 'https://images.unsplash.com/photo-1547234935-80c7145ec969?w=400&h=600&fit=crop',
    description: 'Paul Atreides leads nomadic tribes in a battle to control the desert planet.',
    deviceId: 'DEV-8f29a1',
  },
  {
    id: 'm_004',
    title: 'The Matrix',
    type: 'movie',
    codec: 'H.264',
    duration: 8160,
    year: 1999,
    rating: 8.7,
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=600&fit=crop',
    description: 'A computer programmer discovers the true nature of reality.',
    deviceId: 'DEV-8f29a1',
  },
  {
    id: 'm_005',
    title: 'Inception',
    type: 'movie',
    codec: 'H.265',
    duration: 8880,
    year: 2010,
    rating: 8.8,
    thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop',
    description: 'A thief who steals secrets through dream-sharing technology.',
    deviceId: 'DEV-b3c2d1',
  },
  {
    id: 'm_006',
    title: 'Avatar',
    type: 'movie',
    codec: 'H.265',
    duration: 9720,
    year: 2009,
    rating: 7.9,
    thumbnail: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=400&h=600&fit=crop',
    description: 'A marine on an alien planet becomes torn between two worlds.',
    deviceId: 'DEV-b3c2d1',
  },
];

export function useMediaNodes() {
  const [devices, setDevices] = useState<MediaDevice[]>(DEMO_DEVICES);
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>(DEMO_MEDIA);
  const [isScanning, setIsScanning] = useState(false);
  const [tokens, setTokens] = useState<Map<string, AuthToken>>(new Map());

  const scanNetwork = useCallback(async (): Promise<MediaDevice[]> => {
    setIsScanning(true);
    
    // Simulate network scan delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Simulate discovering new device
    const newDevice: MediaDevice = {
      id: `DEV-${Math.random().toString(36).substr(2, 6)}`,
      name: 'New-Device-Found',
      ip: `192.168.1.${Math.floor(Math.random() * 50) + 50}`,
      port: 8899,
      status: 'online',
      mediaCount: Math.floor(Math.random() * 500),
      isAuthenticated: false,
    };
    
    setDevices(prev => {
      const exists = prev.find(d => d.ip === newDevice.ip);
      if (exists) return prev;
      return [...prev, newDevice];
    });
    
    setIsScanning(false);
    return [...devices, newDevice];
  }, [devices]);

  const addDeviceManually = useCallback((ip: string, port: number): MediaDevice => {
    const newDevice: MediaDevice = {
      id: `DEV-${Math.random().toString(36).substr(2, 6)}`,
      name: `Device-${ip}`,
      ip,
      port,
      status: 'connecting',
      isAuthenticated: false,
    };
    
    setDevices(prev => [...prev, newDevice]);
    
    // Simulate connection
    setTimeout(() => {
      setDevices(prev => 
        prev.map(d => d.id === newDevice.id 
          ? { ...d, status: 'online' as const, name: `Media-Server-${ip.split('.').pop()}` }
          : d
        )
      );
    }, 2000);
    
    return newDevice;
  }, []);

  const authenticateDevice = useCallback(async (
    deviceId: string, 
    password: string
  ): Promise<AuthToken | null> => {
    // Simulate challenge-response authentication
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // For demo, accept any password
    const token: AuthToken = {
      accessToken: `LAN-JWT-${Math.random().toString(36).substr(2, 16)}`,
      expiresIn: 86400,
      deviceId,
    };
    
    setTokens(prev => new Map(prev).set(deviceId, token));
    setDevices(prev => 
      prev.map(d => d.id === deviceId ? { ...d, isAuthenticated: true } : d)
    );
    
    return token;
  }, []);

  const getDeviceMedia = useCallback((deviceId: string): MediaItem[] => {
    return mediaLibrary.filter(m => m.deviceId === deviceId);
  }, [mediaLibrary]);

  const getStreamUrl = useCallback((device: MediaDevice, mediaId: string): string => {
    return `http://${device.ip}:${device.port}/stream/${mediaId}`;
  }, []);

  return {
    devices,
    mediaLibrary,
    isScanning,
    tokens,
    scanNetwork,
    addDeviceManually,
    authenticateDevice,
    getDeviceMedia,
    getStreamUrl,
  };
}

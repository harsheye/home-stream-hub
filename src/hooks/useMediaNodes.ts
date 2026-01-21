import { useState, useCallback } from 'react';
import { MediaDevice, MediaItem, AuthToken, MediaLibrary } from '@/types/media';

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
    isLocal: false,
    isShared: true,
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
    isLocal: false,
    isShared: true,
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
    isLocal: false,
    isShared: true,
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
    isLocal: false,
    isShared: true,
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
    isLocal: false,
    isShared: true,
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
    isLocal: false,
    isShared: true,
  },
];

const LOCAL_MEDIA: MediaItem[] = [
  {
    id: 'local_001',
    title: 'My Home Video',
    type: 'movie',
    codec: 'H.264',
    duration: 3600,
    year: 2024,
    thumbnail: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop',
    description: 'Family vacation footage.',
    deviceId: 'local',
    isLocal: true,
    isShared: true,
  },
  {
    id: 'local_002',
    title: 'Project Demo',
    type: 'movie',
    codec: 'H.265',
    duration: 1800,
    year: 2024,
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=600&fit=crop',
    description: 'Demo video for project presentation.',
    deviceId: 'local',
    isLocal: true,
    isShared: false,
  },
];

const DEMO_LIBRARIES: MediaLibrary[] = [
  { id: 'lib_001', name: 'Movies', path: '/home/user/Movies', mediaCount: 150, isLocal: true },
  { id: 'lib_002', name: 'TV Shows', path: '/home/user/TV Shows', mediaCount: 320, isLocal: true },
  { id: 'lib_003', name: 'Music', path: '/home/user/Music', mediaCount: 500, isLocal: true },
];

export function useMediaNodes() {
  const [devices, setDevices] = useState<MediaDevice[]>(DEMO_DEVICES);
  const [mediaLibrary, setMediaLibrary] = useState<MediaItem[]>([...DEMO_MEDIA, ...LOCAL_MEDIA]);
  const [localMedia, setLocalMedia] = useState<MediaItem[]>(LOCAL_MEDIA);
  const [libraries, setLibraries] = useState<MediaLibrary[]>(DEMO_LIBRARIES);
  const [isScanning, setIsScanning] = useState(false);
  const [tokens, setTokens] = useState<Map<string, AuthToken>>(new Map());

  const scanNetwork = useCallback(async (): Promise<MediaDevice[]> => {
    setIsScanning(true);
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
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
    await new Promise(resolve => setTimeout(resolve, 1500));
    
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

  const saveDevicePassword = useCallback((deviceId: string, password: string) => {
    setDevices(prev => 
      prev.map(d => d.id === deviceId ? { ...d, savedPassword: password } : d)
    );
  }, []);

  const addMedia = useCallback((media: Partial<MediaItem>) => {
    const newMedia: MediaItem = {
      id: `media_${Math.random().toString(36).substr(2, 8)}`,
      title: media.title || 'Untitled',
      type: media.type || 'movie',
      year: media.year || new Date().getFullYear(),
      isLocal: media.isLocal ?? true,
      isShared: media.isShared ?? true,
      deviceId: media.isLocal ? 'local' : media.deviceId || 'local',
      thumbnail: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop',
      ...media,
    };

    if (newMedia.isLocal) {
      setLocalMedia(prev => [...prev, newMedia]);
    }
    setMediaLibrary(prev => [...prev, newMedia]);
  }, []);

  const addLibrary = useCallback((library: Partial<MediaLibrary>) => {
    const newLibrary: MediaLibrary = {
      id: `lib_${Math.random().toString(36).substr(2, 8)}`,
      name: library.name || 'New Library',
      path: library.path || '/path/to/media',
      mediaCount: 0,
      isLocal: library.isLocal ?? true,
    };
    setLibraries(prev => [...prev, newLibrary]);
  }, []);

  const toggleMediaShare = useCallback((mediaId: string, shared: boolean) => {
    setLocalMedia(prev => 
      prev.map(m => m.id === mediaId ? { ...m, isShared: shared } : m)
    );
    setMediaLibrary(prev => 
      prev.map(m => m.id === mediaId ? { ...m, isShared: shared } : m)
    );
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
    localMedia,
    libraries,
    isScanning,
    tokens,
    scanNetwork,
    addDeviceManually,
    authenticateDevice,
    saveDevicePassword,
    addMedia,
    addLibrary,
    toggleMediaShare,
    getDeviceMedia,
    getStreamUrl,
  };
}

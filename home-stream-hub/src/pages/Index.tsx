import { useState, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardView } from '@/components/views/DashboardView';
import { DevicesView } from '@/components/views/DevicesView';
import { LibraryView } from '@/components/views/LibraryView';
import { LocalMediaView } from '@/components/views/LocalMediaView';
import { SettingsView } from '@/components/views/SettingsView';
import { AuthModal } from '@/components/AuthModal';
import { MediaPlayer } from '@/components/MediaPlayer';
import { useMediaNodes } from '@/hooks/useMediaNodes';
import { MediaDevice, MediaItem, MediaLibrary } from '@/types/media';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const Index = () => {
  const { toast } = useToast();
  const [currentView, setCurrentView] = useState('library'); // Default to library
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { 
    devices, 
    mediaLibrary,
    localMedia,
    libraries,
    isScanning, 
    scanNetwork, 
    addDeviceManually,
    authenticateDevice,
    saveDevicePassword,
    addMedia,
    addLibrary,
    toggleMediaShare,
  } = useMediaNodes();

  // Auth Modal State
  const [authDevice, setAuthDevice] = useState<MediaDevice | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Player State
  const [playerMedia, setPlayerMedia] = useState<MediaItem | null>(null);
  const [playerDevice, setPlayerDevice] = useState<MediaDevice | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);

  // Handlers
  const handleDeviceConnect = useCallback((device: MediaDevice) => {
    toast({
      title: "Connecting...",
      description: `Attempting to connect to ${device.name}`,
    });
  }, [toast]);

  const handleDeviceAuth = useCallback((device: MediaDevice) => {
    setAuthDevice(device);
    setIsAuthModalOpen(true);
  }, []);

  const handleDeviceBrowse = useCallback((device: MediaDevice) => {
    setCurrentView('library');
    toast({
      title: "Library Loaded",
      description: `Browsing media from ${device.name}`,
    });
  }, [toast]);

  const handleAuthenticate = async (deviceId: string, password: string) => {
    await authenticateDevice(deviceId, password);
    toast({
      title: "Paired Successfully",
      description: "You can now browse and stream media from this device.",
    });
  };

  const handleMediaPlay = useCallback((media: MediaItem) => {
    const device = devices.find(d => d.id === media.deviceId);
    if (media.isLocal) {
      // Local media doesn't need device auth
      setPlayerMedia(media);
      setPlayerDevice(null);
      setIsPlayerOpen(true);
      return;
    }
    if (!device?.isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please pair with this device first to stream media.",
        variant: "destructive",
      });
      return;
    }
    setPlayerMedia(media);
    setPlayerDevice(device);
    setIsPlayerOpen(true);
  }, [devices, toast]);

  const handleScan = useCallback(async () => {
    toast({
      title: "Scanning Network",
      description: "Looking for media nodes on your LAN...",
    });
    await scanNetwork();
    toast({
      title: "Scan Complete",
      description: "Found new devices on your network.",
    });
  }, [scanNetwork, toast]);

  const handleAddManual = useCallback((ip: string, port: number) => {
    addDeviceManually(ip, port);
    toast({
      title: "Device Added",
      description: `Connecting to ${ip}:${port}...`,
    });
  }, [addDeviceManually, toast]);

  const handleSavePassword = useCallback((deviceId: string, password: string) => {
    saveDevicePassword(deviceId, password);
    toast({
      title: "Password Saved",
      description: "Device password has been saved securely.",
    });
  }, [saveDevicePassword, toast]);

  const handleAddMedia = useCallback((media: Partial<MediaItem>) => {
    addMedia(media);
  }, [addMedia]);

  const handleAddLibrary = useCallback((library: Partial<MediaLibrary>) => {
    addLibrary(library);
  }, [addLibrary]);

  const handleToggleShare = useCallback((mediaId: string, shared: boolean) => {
    toggleMediaShare(mediaId, shared);
    toast({
      title: shared ? "Media Shared" : "Media Made Private",
      description: shared ? "Other devices can now access this media." : "This media is now private.",
    });
  }, [toggleMediaShare, toast]);

  return (
    <div className="min-h-screen">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
      />
      
      <main className={cn(
        "p-6 lg:p-8 transition-all duration-300",
        isCollapsed ? "ml-20" : "ml-20 lg:ml-64"
      )}>
        {currentView === 'dashboard' && (
          <DashboardView 
            devices={devices}
            recentMedia={mediaLibrary}
            onDeviceConnect={handleDeviceConnect}
            onDeviceAuth={handleDeviceAuth}
            onDeviceBrowse={handleDeviceBrowse}
            onMediaPlay={handleMediaPlay}
          />
        )}

        {currentView === 'devices' && (
          <DevicesView
            devices={devices}
            onConnect={handleDeviceConnect}
            onAuthenticate={handleDeviceAuth}
            onBrowse={handleDeviceBrowse}
            onScan={handleScan}
            isScanning={isScanning}
            onAddManual={handleAddManual}
            onSavePassword={handleSavePassword}
          />
        )}

        {currentView === 'library' && (
          <LibraryView
            media={mediaLibrary}
            devices={devices}
            libraries={libraries}
            onPlay={handleMediaPlay}
            onAddLibrary={handleAddLibrary}
            onAddMedia={handleAddMedia}
          />
        )}

        {currentView === 'local' && (
          <LocalMediaView
            localMedia={localMedia}
            onPlay={handleMediaPlay}
            onAddMedia={handleAddMedia}
            onToggleShare={handleToggleShare}
          />
        )}

        {currentView === 'settings' && (
          <SettingsView />
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        device={authDevice}
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticate={handleAuthenticate}
      />

      {/* Media Player */}
      <MediaPlayer
        media={playerMedia}
        device={playerDevice}
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
      />
    </div>
  );
};

export default Index;

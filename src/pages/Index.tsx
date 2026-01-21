import { useState, useCallback } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { DashboardView } from '@/components/views/DashboardView';
import { DevicesView } from '@/components/views/DevicesView';
import { LibraryView } from '@/components/views/LibraryView';
import { SettingsView } from '@/components/views/SettingsView';
import { NetworkScanner } from '@/components/NetworkScanner';
import { AuthModal } from '@/components/AuthModal';
import { MediaPlayer } from '@/components/MediaPlayer';
import { useMediaNodes } from '@/hooks/useMediaNodes';
import { MediaDevice, MediaItem } from '@/types/media';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { toast } = useToast();
  const [currentView, setCurrentView] = useState('dashboard');
  const { 
    devices, 
    mediaLibrary, 
    isScanning, 
    scanNetwork, 
    addDeviceManually,
    authenticateDevice,
    getDeviceMedia 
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

  const handleDeviceSelect = useCallback((device: MediaDevice) => {
    if (device.isAuthenticated) {
      handleDeviceBrowse(device);
    } else {
      handleDeviceAuth(device);
    }
  }, [handleDeviceBrowse, handleDeviceAuth]);

  return (
    <div className="min-h-screen">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="ml-20 lg:ml-64 p-6 lg:p-8">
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
          />
        )}

        {currentView === 'discover' && (
          <NetworkScanner
            devices={devices}
            isScanning={isScanning}
            onScan={handleScan}
            onAddManual={handleAddManual}
            onDeviceSelect={handleDeviceSelect}
          />
        )}

        {currentView === 'library' && (
          <LibraryView
            media={mediaLibrary}
            devices={devices}
            onPlay={handleMediaPlay}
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

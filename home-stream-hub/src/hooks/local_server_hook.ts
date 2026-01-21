// src/hooks/useLocalServer.ts
import { useState, useCallback, useEffect } from 'react';
import axios from 'axios';

interface ServerConfig {
  deviceId: string;
  deviceName: string;
  serverPort: number;
  broadcastEnabled: boolean;
  requireAuth: boolean;
}

export function useLocalServer() {
  const [config, setConfig] = useState<ServerConfig | null>(null);
  const [isServerRunning, setIsServerRunning] = useState(false);
  const [localClient] = useState(() => 
    axios.create({
      baseURL: 'http://localhost:8899',
      timeout: 5000
    })
  );

  // Check if local server is running
  const checkServerStatus = useCallback(async () => {
    try {
      const { data } = await localClient.get('/health');
      setIsServerRunning(true);
      setConfig({
        deviceId: data.deviceId,
        deviceName: data.deviceName || 'Local Server',
        serverPort: 8899,
        broadcastEnabled: data.broadcastEnabled,
        requireAuth: data.requireAuth
      });
      return true;
    } catch (err) {
      setIsServerRunning(false);
      return false;
    }
  }, [localClient]);

  // Add media to local server
  const addLocalMedia = useCallback(async (media: {
    title: string;
    type: 'movie' | 'series' | 'music' | 'photo';
    year?: number;
    filePath: string;
    isShared?: boolean;
    libraryId: string;
  }) => {
    try {
      const { data } = await localClient.post('/metadata', media);
      return data;
    } catch (err) {
      console.error('Failed to add media:', err);
      throw err;
    }
  }, [localClient]);

  // Update media
  const updateLocalMedia = useCallback(async (
    mediaId: string,
    updates: any
  ) => {
    try {
      const { data } = await localClient.patch(`/metadata/${mediaId}`, updates);
      return data;
    } catch (err) {
      console.error('Failed to update media:', err);
      throw err;
    }
  }, [localClient]);

  // Delete media
  const deleteLocalMedia = useCallback(async (mediaId: string) => {
    try {
      await localClient.delete(`/metadata/${mediaId}`);
      return true;
    } catch (err) {
      console.error('Failed to delete media:', err);
      return false;
    }
  }, [localClient]);

  // Get local library
  const getLocalLibrary = useCallback(async () => {
    try {
      const { data } = await localClient.get('/metadata/local');
      return data.media;
    } catch (err) {
      console.error('Failed to get local library:', err);
      return [];
    }
  }, [localClient]);

  // Update server config
  const updateServerConfig = useCallback(async (updates: Partial<ServerConfig>) => {
    try {
      // This would need a config update endpoint on the backend
      const { data } = await localClient.patch('/config', updates);
      setConfig(prev => prev ? { ...prev, ...data } : null);
      return data;
    } catch (err) {
      console.error('Failed to update config:', err);
      throw err;
    }
  }, [localClient]);

  // Set server password
  const setServerPassword = useCallback(async (password: string) => {
    try {
      await localClient.post('/auth/password', { password });
      return true;
    } catch (err) {
      console.error('Failed to set password:', err);
      return false;
    }
  }, [localClient]);

  // Check server status on mount
  useEffect(() => {
    checkServerStatus();
    
    // Poll every 30 seconds
    const interval = setInterval(checkServerStatus, 30000);
    return () => clearInterval(interval);
  }, [checkServerStatus]);

  return {
    config,
    isServerRunning,
    checkServerStatus,
    addLocalMedia,
    updateLocalMedia,
    deleteLocalMedia,
    getLocalLibrary,
    updateServerConfig,
    setServerPassword,
    localClient
  };
}
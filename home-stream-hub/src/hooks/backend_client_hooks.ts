// src/hooks/useBackendClient.ts
import { useState, useCallback, useEffect } from 'react';
import axios, { AxiosInstance } from 'axios';
import crypto from 'crypto-js';

interface BackendDevice {
  url: string;
  deviceId: string;
  token?: string;
}

export function useBackendClient() {
  const [client, setClient] = useState<AxiosInstance | null>(null);
  const [connectedDevice, setConnectedDevice] = useState<BackendDevice | null>(null);

  // Create axios client for a device
  const connectToDevice = useCallback((ip: string, port: number) => {
    const baseURL = `http://${ip}:${port}`;
    const newClient = axios.create({
      baseURL,
      timeout: 10000,
    });

    setClient(newClient);
    return newClient;
  }, []);

  // Authenticate with a device
  const authenticate = useCallback(async (
    deviceClient: AxiosInstance,
    deviceId: string,
    password: string
  ): Promise<string | null> => {
    try {
      // Step 1: Request challenge
      const { data: challengeData } = await deviceClient.post('/auth/pair/request', {
        clientId: `CLIENT-${Date.now()}`
      });

      // Step 2: Compute HMAC response
      const response = crypto.HmacSHA256(challengeData.challenge, password).toString();

      // Step 3: Verify and get token
      const { data: tokenData } = await deviceClient.post('/auth/pair/verify', {
        clientId: `CLIENT-${Date.now()}`,
        deviceId,
        response
      });

      // Store token
      const token = tokenData.accessToken;
      
      // Update client with auth header
      deviceClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setConnectedDevice({
        url: deviceClient.defaults.baseURL!,
        deviceId,
        token
      });

      return token;
    } catch (err) {
      console.error('Authentication failed:', err);
      return null;
    }
  }, []);

  // Fetch library from device
  const fetchLibrary = useCallback(async (deviceClient: AxiosInstance) => {
    try {
      const { data } = await deviceClient.get('/library');
      return data.media;
    } catch (err) {
      console.error('Failed to fetch library:', err);
      return [];
    }
  }, []);

  // Stream media
  const getStreamUrl = useCallback((
    deviceClient: AxiosInstance,
    mediaId: string
  ): string => {
    return `${deviceClient.defaults.baseURL}/stream/${mediaId}`;
  }, []);

  return {
    client,
    connectedDevice,
    connectToDevice,
    authenticate,
    fetchLibrary,
    getStreamUrl
  };
}
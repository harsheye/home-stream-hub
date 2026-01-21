// backend/src/services/ConfigService.ts
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface DeviceConfig {
  deviceId: string;
  deviceName: string;
  serverPort: number;
  discoveryPort: number;
  passwordHash?: string;
  broadcastEnabled: boolean;
  autoDiscovery: boolean;
  requireAuth: boolean;
  maxConnections: number;
  libraries: LibraryConfig[];
}

export interface LibraryConfig {
  id: string;
  name: string;
  path: string;
  enabled: boolean;
}

export class ConfigService {
  private configPath: string;
  private config: DeviceConfig;

  constructor(configPath?: string) {
    this.configPath = configPath || path.join(process.cwd(), 'config.json');
    this.config = this.loadConfig();
  }

  private loadConfig(): DeviceConfig {
    try {
      if (fs.existsSync(this.configPath)) {
        const data = fs.readFileSync(this.configPath, 'utf-8');
        return JSON.parse(data);
      }
    } catch (err) {
      console.error('Error loading config:', err);
    }

    // Return default config
    return this.createDefaultConfig();
  }

  private createDefaultConfig(): DeviceConfig {
    return {
      deviceId: `DEV-${crypto.randomBytes(3).toString('hex')}`,
      deviceName: `MediaNode-${os.hostname()}`,
      serverPort: 8899,
      discoveryPort: 8898,
      broadcastEnabled: true,
      autoDiscovery: true,
      requireAuth: true,
      maxConnections: 10,
      libraries: []
    };
  }

  getConfig(): DeviceConfig {
    return { ...this.config };
  }

  updateConfig(updates: Partial<DeviceConfig>): DeviceConfig {
    this.config = { ...this.config, ...updates };
    this.saveConfig();
    return this.getConfig();
  }

  addLibrary(library: Omit<LibraryConfig, 'id'>): LibraryConfig {
    const newLibrary: LibraryConfig = {
      id: `lib_${crypto.randomBytes(4).toString('hex')}`,
      ...library,
      enabled: true
    };
    
    this.config.libraries.push(newLibrary);
    this.saveConfig();
    return newLibrary;
  }

  removeLibrary(libraryId: string): boolean {
    const initialLength = this.config.libraries.length;
    this.config.libraries = this.config.libraries.filter(l => l.id !== libraryId);
    
    if (this.config.libraries.length < initialLength) {
      this.saveConfig();
      return true;
    }
    return false;
  }

  updateLibrary(libraryId: string, updates: Partial<LibraryConfig>): LibraryConfig | null {
    const library = this.config.libraries.find(l => l.id === libraryId);
    if (!library) return null;

    Object.assign(library, updates);
    this.saveConfig();
    return library;
  }

  private saveConfig(): void {
    try {
      fs.writeFileSync(
        this.configPath, 
        JSON.stringify(this.config, null, 2),
        'utf-8'
      );
    } catch (err) {
      console.error('Error saving config:', err);
    }
  }

  regenerateDeviceId(): string {
    this.config.deviceId = `DEV-${crypto.randomBytes(3).toString('hex')}`;
    this.saveConfig();
    return this.config.deviceId;
  }
}

import os from 'os';
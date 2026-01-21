// backend/src/server.ts
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { MediaServer } from '../services/MediaServer';
import { DiscoveryService } from '../services/DiscoveryService';
import { AuthService } from '../services/AuthService';
import { StreamService } from '../services/StreamService';
import { MetadataService } from '../services/MetadataService';
import { ConfigService } from '../services/ConfigService';

export class MediaNode {
  private app: express.Application;
  private server: any;
  private mediaServer: MediaServer;
  private discoveryService: DiscoveryService;
  private authService: AuthService;
  private streamService: StreamService;
  private metadataService: MetadataService;
  private configService: ConfigService;

  constructor() {
    this.app = express();
    this.configService = new ConfigService();
    this.authService = new AuthService();
    this.metadataService = new MetadataService();
    this.streamService = new StreamService(this.metadataService);
    this.mediaServer = new MediaServer(
      this.authService,
      this.metadataService,
      this.streamService
    );
    this.discoveryService = new DiscoveryService(this.configService);

    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    
    // Logging middleware
    this.app.use((req, res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      next();
    });
  }

  private setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        deviceId: this.configService.getConfig().deviceId,
        broadcastEnabled: this.configService.getConfig().broadcastEnabled
      });
    });

    // Mount service routes
    this.app.use('/auth', this.mediaServer.getAuthRouter());
    this.app.use('/library', this.mediaServer.getLibraryRouter());
    this.app.use('/stream', this.mediaServer.getStreamRouter());
    this.app.use('/metadata', this.mediaServer.getMetadataRouter());
    this.app.use('/config', this.mediaServer.getConfigRouter());
  }

  async start() {
    const config = this.configService.getConfig();
    
    // Start HTTP server
    this.server = createServer(this.app);
    this.server.listen(config.serverPort, () => {
      console.log(`🚀 Media Server running on port ${config.serverPort}`);
      console.log(`📡 Device ID: ${config.deviceId}`);
      console.log(`📢 Broadcast: ${config.broadcastEnabled ? 'ENABLED' : 'DISABLED'}`);
    });

    // Start discovery service only if broadcasting is enabled
    if (config.broadcastEnabled) {
      await this.discoveryService.start();
      console.log(`🔍 Discovery Service running on port ${config.discoveryPort}`);
    } else {
      console.log(`🔇 Discovery Service DISABLED (receive-only mode)`);
    }

    // Initialize media scanner
    await this.metadataService.scanLibraries();
  }

  async stop() {
    console.log('Shutting down Media Node...');
    
    if (this.configService.getConfig().broadcastEnabled) {
      await this.discoveryService.stop();
    }
    
    if (this.server) {
      this.server.close();
    }
    
    console.log('Media Node stopped');
  }
}

// Start the server
if (require.main === module) {
  const node = new MediaNode();
  
  node.start().catch(err => {
    console.error('Failed to start Media Node:', err);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await node.stop();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    await node.stop();
    process.exit(0);
  });
}
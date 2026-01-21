// backend/src/services/DiscoveryService.ts
import dgram from 'dgram';
import os from 'os';
import { ConfigService } from './ConfigService';

export interface DiscoveryPacket {
  type: 'MEDIA_NODE_ANNOUNCE' | 'MEDIA_NODE_QUERY';
  deviceId: string;
  ip: string;
  port: number;
  name: string;
  timestamp: number;
}

export class DiscoveryService {
  private socket?: dgram.Socket;
  private broadcastInterval?: NodeJS.Timeout;
  private configService: ConfigService;
  private readonly BROADCAST_INTERVAL = 10000; // 10 seconds
  private readonly MULTICAST_ADDR = '239.255.255.250';

  constructor(configService: ConfigService) {
    this.configService = configService;
  }

  async start(): Promise<void> {
    const config = this.configService.getConfig();
    
    // Only start if broadcasting is enabled
    if (!config.broadcastEnabled) {
      console.log('Discovery broadcasting disabled');
      return;
    }

    this.socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });

    // Bind to discovery port
    await new Promise<void>((resolve, reject) => {
      this.socket!.bind(config.discoveryPort, () => {
        this.socket!.setBroadcast(true);
        this.socket!.setMulticastTTL(128);
        this.socket!.addMembership(this.MULTICAST_ADDR);
        resolve();
      });
      this.socket!.on('error', reject);
    });

    // Listen for discovery queries
    this.socket.on('message', (msg, rinfo) => {
      try {
        const packet: DiscoveryPacket = JSON.parse(msg.toString());
        
        if (packet.type === 'MEDIA_NODE_QUERY') {
          // Respond to query
          this.sendAnnouncement(rinfo.address, rinfo.port);
        }
      } catch (err) {
        // Ignore invalid packets
      }
    });

    // Start periodic announcements
    this.broadcastInterval = setInterval(() => {
      this.broadcastAnnouncement();
    }, this.BROADCAST_INTERVAL);

    // Send initial announcement
    this.broadcastAnnouncement();

    console.log(`Discovery service broadcasting on ${this.MULTICAST_ADDR}:${config.discoveryPort}`);
  }

  async stop(): Promise<void> {
    if (this.broadcastInterval) {
      clearInterval(this.broadcastInterval);
      this.broadcastInterval = undefined;
    }

    if (this.socket) {
      this.socket.close();
      this.socket = undefined;
    }
  }

  private broadcastAnnouncement(): void {
    const config = this.configService.getConfig();
    const localIp = this.getLocalIp();

    const packet: DiscoveryPacket = {
      type: 'MEDIA_NODE_ANNOUNCE',
      deviceId: config.deviceId,
      ip: localIp,
      port: config.serverPort,
      name: config.deviceName,
      timestamp: Date.now()
    };

    const message = Buffer.from(JSON.stringify(packet));

    this.socket!.send(
      message,
      0,
      message.length,
      this.configService.getConfig().discoveryPort,
      this.MULTICAST_ADDR,
      (err) => {
        if (err) {
          console.error('Broadcast error:', err);
        }
      }
    );
  }

  private sendAnnouncement(ip: string, port: number): void {
    const config = this.configService.getConfig();
    const localIp = this.getLocalIp();

    const packet: DiscoveryPacket = {
      type: 'MEDIA_NODE_ANNOUNCE',
      deviceId: config.deviceId,
      ip: localIp,
      port: config.serverPort,
      name: config.deviceName,
      timestamp: Date.now()
    };

    const message = Buffer.from(JSON.stringify(packet));
    this.socket!.send(message, 0, message.length, port, ip);
  }

  private getLocalIp(): string {
    const interfaces = os.networkInterfaces();
    
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name]!) {
        // Skip internal and non-IPv4 addresses
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
    
    return '127.0.0.1';
  }

  // Client-side: Listen for announcements
  static createListener(
    port: number,
    onNodeFound: (node: DiscoveryPacket) => void
  ): dgram.Socket {
    const socket = dgram.createSocket({ type: 'udp4', reuseAddr: true });

    socket.bind(port, () => {
      socket.setBroadcast(true);
      socket.setMulticastTTL(128);
      socket.addMembership('239.255.255.250');
    });

    socket.on('message', (msg) => {
      try {
        const packet: DiscoveryPacket = JSON.parse(msg.toString());
        
        if (packet.type === 'MEDIA_NODE_ANNOUNCE') {
          onNodeFound(packet);
        }
      } catch (err) {
        // Ignore invalid packets
      }
    });

    return socket;
  }

  // Client-side: Send query
  static sendQuery(port: number): void {
    const socket = dgram.createSocket('udp4');
    
    const packet: DiscoveryPacket = {
      type: 'MEDIA_NODE_QUERY',
      deviceId: 'query',
      ip: '',
      port: 0,
      name: '',
      timestamp: Date.now()
    };

    const message = Buffer.from(JSON.stringify(packet));
    
    socket.send(
      message,
      0,
      message.length,
      port,
      '239.255.255.250',
      () => {
        socket.close();
      }
    );
  }
}
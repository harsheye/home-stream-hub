// backend/src/services/AuthService.ts
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export interface PairingChallenge {
  clientId: string;
  challenge: string;
  timestamp: number;
}

export interface AuthToken {
  accessToken: string;
  expiresIn: number;
  deviceId: string;
}

export class AuthService {
  private challenges: Map<string, PairingChallenge> = new Map();
  private jwtSecret: string;
  private passwordHash?: string;
  private readonly CHALLENGE_EXPIRY = 5 * 60 * 1000; // 5 minutes
  private readonly TOKEN_EXPIRY = 24 * 60 * 60; // 24 hours

  constructor() {
    // Generate or load JWT secret
    this.jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
  }

  // Set password (bcrypt hash)
  async setPassword(password: string): Promise<void> {
    this.passwordHash = await bcrypt.hash(password, 10);
  }

  // Verify if password is set
  hasPassword(): boolean {
    return !!this.passwordHash;
  }

  // Step 1: Generate challenge for pairing
  generateChallenge(clientId: string): { challenge: string } {
    const challenge = crypto.randomBytes(16).toString('hex');
    
    this.challenges.set(clientId, {
      clientId,
      challenge,
      timestamp: Date.now()
    });

    // Clean up old challenges
    this.cleanupExpiredChallenges();

    return { challenge };
  }

  // Step 2: Verify challenge response
  async verifyChallenge(
    clientId: string, 
    deviceId: string,
    response: string
  ): Promise<AuthToken | null> {
    const challenge = this.challenges.get(clientId);
    
    if (!challenge) {
      console.error('Challenge not found for client:', clientId);
      return null;
    }

    // Check if challenge expired
    if (Date.now() - challenge.timestamp > this.CHALLENGE_EXPIRY) {
      this.challenges.delete(clientId);
      console.error('Challenge expired for client:', clientId);
      return null;
    }

    // If no password set, allow connection (first-time setup)
    if (!this.passwordHash) {
      return this.generateToken(deviceId);
    }

    // Compute expected HMAC
    const expectedResponse = crypto
      .createHmac('sha256', this.passwordHash)
      .update(challenge.challenge)
      .digest('hex');

    // Verify response
    if (response !== expectedResponse) {
      console.error('Invalid challenge response from client:', clientId);
      return null;
    }

    // Clean up used challenge
    this.challenges.delete(clientId);

    return this.generateToken(deviceId);
  }

  // Generate JWT token
  private generateToken(deviceId: string): AuthToken {
    const accessToken = jwt.sign(
      { deviceId, type: 'lan-access' },
      this.jwtSecret,
      { expiresIn: this.TOKEN_EXPIRY }
    );

    return {
      accessToken,
      expiresIn: this.TOKEN_EXPIRY,
      deviceId
    };
  }

  // Verify JWT token
  verifyToken(token: string): { deviceId: string } | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      return { deviceId: decoded.deviceId };
    } catch (err) {
      console.error('Token verification failed:', err);
      return null;
    }
  }

  // Middleware to protect routes
  authMiddleware = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const verified = this.verifyToken(token);

    if (!verified) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.deviceId = verified.deviceId;
    next();
  };

  // Clean up expired challenges
  private cleanupExpiredChallenges(): void {
    const now = Date.now();
    for (const [clientId, challenge] of this.challenges.entries()) {
      if (now - challenge.timestamp > this.CHALLENGE_EXPIRY) {
        this.challenges.delete(clientId);
      }
    }
  }

  // Get password hash for storage
  getPasswordHash(): string | undefined {
    return this.passwordHash;
  }

  // Load password hash from storage
  loadPasswordHash(hash: string): void {
    this.passwordHash = hash;
  }
}
// backend/src/services/MediaServer.ts
import { Router } from 'express';
import { AuthService } from './AuthService';
import { MetadataService } from './MetadataService';
import { StreamService } from './StreamService';

export class MediaServer {
  private authService: AuthService;
  private metadataService: MetadataService;
  private streamService: StreamService;

  constructor(
    authService: AuthService,
    metadataService: MetadataService,
    streamService: StreamService
  ) {
    this.authService = authService;
    this.metadataService = metadataService;
    this.streamService = streamService;
  }

  // Auth routes
  getAuthRouter(): Router {
    const router = Router();

    // Request pairing challenge
    router.post('/pair/request', (req, res) => {
      const { clientId } = req.body;
      
      if (!clientId) {
        return res.status(400).json({ error: 'clientId required' });
      }

      const challenge = this.authService.generateChallenge(clientId);
      res.json(challenge);
    });

    // Verify challenge response
    router.post('/pair/verify', async (req, res) => {
      const { clientId, deviceId, response } = req.body;

      if (!clientId || !deviceId || !response) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const token = await this.authService.verifyChallenge(clientId, deviceId, response);

      if (!token) {
        return res.status(401).json({ error: 'Authentication failed' });
      }

      res.json(token);
    });

    // Set password (admin only - no auth required on first setup)
    router.post('/password', async (req, res) => {
      const { password } = req.body;

      if (!password || password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
      }

      // TODO: Add admin auth check for password changes
      await this.authService.setPassword(password);
      res.json({ success: true });
    });

    return router;
  }

  // Library routes
  getLibraryRouter(): Router {
    const router = Router();

    // Get library (requires auth)
    router.get('/', this.authService.authMiddleware, (req, res) => {
      const media = this.metadataService.getSharedMedia();
      res.json({ media });
    });

    // Get specific media metadata
    router.get('/:mediaId', this.authService.authMiddleware, (req, res) => {
      const media = this.metadataService.getMedia(req.params.mediaId);
      
      if (!media) {
        return res.status(404).json({ error: 'Media not found' });
      }

      if (!media.isShared) {
        return res.status(403).json({ error: 'Media not shared' });
      }

      res.json(media);
    });

    return router;
  }

  // Stream routes
  getStreamRouter(): Router {
    const router = Router();

    // Stream media file
    router.get('/:mediaId', this.authService.authMiddleware, async (req, res) => {
      const { mediaId } = req.params;
      const range = req.headers.range;

      const media = this.metadataService.getMedia(mediaId);
      
      if (!media) {
        return res.status(404).json({ error: 'Media not found' });
      }

      if (!media.isShared) {
        return res.status(403).json({ error: 'Media not shared' });
      }

      const stream = await this.streamService.streamMedia(mediaId, range);

      if (!stream) {
        return res.status(500).json({ error: 'Stream error' });
      }

      // Set headers
      const headers: Record<string, any> = {
        'Content-Type': stream.contentType,
        'Accept-Ranges': 'bytes',
        'Content-Length': stream.end - stream.start + 1,
      };

      if (range) {
        headers['Content-Range'] = `bytes ${stream.start}-${stream.end}/${stream.total}`;
        res.writeHead(206, headers);
      } else {
        res.writeHead(200, headers);
      }

      stream.stream.pipe(res);

      stream.stream.on('error', (err) => {
        console.error('Stream error:', err);
        res.end();
      });
    });

    return router;
  }

  // Metadata management routes (local only, no auth)
  getMetadataRouter(): Router {
    const router = Router();

    // Add media
    router.post('/', (req, res) => {
      const { title, type, year, filePath, isShared, libraryId } = req.body;

      if (!title || !type || !filePath || !libraryId) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      try {
        const media = this.metadataService.addMedia({
          title,
          type,
          year,
          filePath,
          isShared,
          libraryId
        });

        res.json(media);
      } catch (err: any) {
        res.status(500).json({ error: err.message });
      }
    });

    // Update media
    router.patch('/:mediaId', (req, res) => {
      const media = this.metadataService.updateMedia(req.params.mediaId, req.body);

      if (!media) {
        return res.status(404).json({ error: 'Media not found' });
      }

      res.json(media);
    });

    // Delete media
    router.delete('/:mediaId', (req, res) => {
      const deleted = this.metadataService.deleteMedia(req.params.mediaId);

      if (!deleted) {
        return res.status(404).json({ error: 'Media not found' });
      }

      res.json({ success: true });
    });

    // Get local media (all, including non-shared)
    router.get('/local', (req, res) => {
      const media = this.metadataService.getAllMedia();
      res.json({ media });
    });

    return router;
  }

  // Config routes
  getConfigRouter(): Router {
    const router = Router();

    // Get config info (no auth - public info)
    router.get('/info', (req, res) => {
      res.json({
        requiresAuth: this.authService.hasPassword(),
        activeStreams: this.streamService.getActiveStreamCount()
      });
    });

    return router;
  }
}
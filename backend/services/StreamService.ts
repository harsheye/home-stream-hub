// backend/src/services/StreamService.ts
import fs from 'fs';
import { MetadataService } from './MetadataService';

export class StreamService {
  private metadataService: MetadataService;
  private activeStreams: Map<string, NodeJS.Timeout> = new Map();

  constructor(metadataService: MetadataService) {
    this.metadataService = metadataService;
  }

  // Handle HTTP range streaming
  async streamMedia(mediaId: string, range?: string): Promise<{
    stream: fs.ReadStream;
    start: number;
    end: number;
    total: number;
    contentType: string;
  } | null> {
    const media = this.metadataService.getMedia(mediaId);
    
    if (!media) {
      console.error('Media not found:', mediaId);
      return null;
    }

    if (!fs.existsSync(media.filePath)) {
      console.error('File not found:', media.filePath);
      return null;
    }

    const stat = fs.statSync(media.filePath);
    const fileSize = stat.size;

    let start = 0;
    let end = fileSize - 1;

    // Parse Range header
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      start = parseInt(parts[0], 10);
      end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    }

    const chunkSize = end - start + 1;
    const stream = fs.createReadStream(media.filePath, { start, end });

    // Track active stream
    const streamId = `${mediaId}-${Date.now()}`;
    const timeout = setTimeout(() => {
      this.activeStreams.delete(streamId);
    }, 60000); // Clean up after 1 minute

    this.activeStreams.set(streamId, timeout);

    return {
      stream,
      start,
      end,
      total: fileSize,
      contentType: this.getContentType(media.fileName)
    };
  }

  // Get transcoded stream (future enhancement)
  async getTranscodedStream(
    mediaId: string,
    quality: 'low' | 'medium' | 'high',
    format: string
  ): Promise<any> {
    // TODO: Implement transcoding with ffmpeg
    throw new Error('Transcoding not yet implemented');
  }

  // Get thumbnail
  async getThumbnail(mediaId: string): Promise<Buffer | null> {
    const media = this.metadataService.getMedia(mediaId);
    
    if (!media || !media.thumbnail) {
      return null;
    }

    try {
      return fs.readFileSync(media.thumbnail);
    } catch (err) {
      console.error('Error reading thumbnail:', err);
      return null;
    }
  }

  // Generate thumbnail (future enhancement)
  async generateThumbnail(mediaId: string): Promise<string | null> {
    // TODO: Implement thumbnail generation with ffmpeg
    return null;
  }

  private getContentType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    
    const mimeTypes: Record<string, string> = {
      // Video
      'mp4': 'video/mp4',
      'mkv': 'video/x-matroska',
      'avi': 'video/x-msvideo',
      'mov': 'video/quicktime',
      'wmv': 'video/x-ms-wmv',
      'flv': 'video/x-flv',
      'webm': 'video/webm',
      'm4v': 'video/mp4',
      
      // Audio
      'mp3': 'audio/mpeg',
      'flac': 'audio/flac',
      'wav': 'audio/wav',
      'aac': 'audio/aac',
      'ogg': 'audio/ogg',
      'm4a': 'audio/mp4',
      'wma': 'audio/x-ms-wma',
      
      // Images
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'bmp': 'image/bmp',
      'webp': 'image/webp',
      'svg': 'image/svg+xml'
    };

    return mimeTypes[ext || ''] || 'application/octet-stream';
  }

  // Get active stream count
  getActiveStreamCount(): number {
    return this.activeStreams.size;
  }

  // Cleanup
  cleanup(): void {
    for (const timeout of this.activeStreams.values()) {
      clearTimeout(timeout);
    }
    this.activeStreams.clear();
  }
}
// backend/src/services/MetadataService.ts
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { promisify } from 'util';

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

export interface MediaMetadata {
  id: string;
  title: string;
  type: 'movie' | 'series' | 'music' | 'photo';
  year?: number;
  filePath: string;
  fileName: string;
  fileSize: number;
  codec?: string;
  duration?: number;
  thumbnail?: string;
  rating?: number;
  description?: string;
  isShared: boolean;
  addedAt: number;
  libraryId: string;
}

export interface LibraryMetadata {
  id: string;
  name: string;
  path: string;
  mediaCount: number;
  totalSize: number;
  lastScan: number;
}

export class MetadataService {
  private mediaDatabase: Map<string, MediaMetadata> = new Map();
  private libraryCache: Map<string, LibraryMetadata> = new Map();
  private dbPath: string;

  private readonly VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v'];
  private readonly AUDIO_EXTENSIONS = ['.mp3', '.flac', '.wav', '.aac', '.ogg', '.m4a', '.wma'];
  private readonly IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];

  constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(process.cwd(), 'media-db.json');
    this.loadDatabase();
  }

  // Add media manually
  addMedia(media: {
    title: string;
    type: 'movie' | 'series' | 'music' | 'photo';
    year?: number;
    filePath: string;
    isShared?: boolean;
    libraryId: string;
  }): MediaMetadata {
    const id = `media_${crypto.randomBytes(4).toString('hex')}`;
    
    let fileSize = 0;
    let fileName = '';
    
    try {
      const stats = fs.statSync(media.filePath);
      fileSize = stats.size;
      fileName = path.basename(media.filePath);
    } catch (err) {
      console.error('Error reading file:', err);
      fileName = path.basename(media.filePath);
    }

    const metadata: MediaMetadata = {
      id,
      title: media.title,
      type: media.type,
      year: media.year,
      filePath: media.filePath,
      fileName,
      fileSize,
      isShared: media.isShared ?? true,
      addedAt: Date.now(),
      libraryId: media.libraryId
    };

    this.mediaDatabase.set(id, metadata);
    this.saveDatabase();
    
    return metadata;
  }

  // Update media metadata
  updateMedia(mediaId: string, updates: Partial<MediaMetadata>): MediaMetadata | null {
    const media = this.mediaDatabase.get(mediaId);
    if (!media) return null;

    Object.assign(media, updates);
    this.saveDatabase();
    
    return media;
  }

  // Delete media
  deleteMedia(mediaId: string): boolean {
    const deleted = this.mediaDatabase.delete(mediaId);
    if (deleted) {
      this.saveDatabase();
    }
    return deleted;
  }

  // Get all media
  getAllMedia(): MediaMetadata[] {
    return Array.from(this.mediaDatabase.values());
  }

  // Get shared media only
  getSharedMedia(): MediaMetadata[] {
    return this.getAllMedia().filter(m => m.isShared);
  }

  // Get media by library
  getMediaByLibrary(libraryId: string): MediaMetadata[] {
    return this.getAllMedia().filter(m => m.libraryId === libraryId);
  }

  // Get single media
  getMedia(mediaId: string): MediaMetadata | null {
    return this.mediaDatabase.get(mediaId) || null;
  }

  // Scan library directories
  async scanLibraries(libraries: Array<{ id: string; name: string; path: string }>): Promise<void> {
    console.log('Starting library scan...');
    
    for (const library of libraries) {
      try {
        await this.scanLibrary(library);
      } catch (err) {
        console.error(`Error scanning library ${library.name}:`, err);
      }
    }
    
    this.saveDatabase();
    console.log(`Scan complete. Found ${this.mediaDatabase.size} media items.`);
  }

  private async scanLibrary(library: { id: string; name: string; path: string }): Promise<void> {
    if (!fs.existsSync(library.path)) {
      console.error(`Library path does not exist: ${library.path}`);
      return;
    }

    const files = await this.scanDirectory(library.path);
    let totalSize = 0;
    let addedCount = 0;

    for (const filePath of files) {
      const ext = path.extname(filePath).toLowerCase();
      
      if (this.isMediaFile(ext)) {
        const existing = Array.from(this.mediaDatabase.values())
          .find(m => m.filePath === filePath);
        
        if (!existing) {
          const metadata = await this.extractMetadata(filePath, library.id);
          this.mediaDatabase.set(metadata.id, metadata);
          addedCount++;
        }
        
        try {
          const stats = await stat(filePath);
          totalSize += stats.size;
        } catch (err) {
          // Ignore
        }
      }
    }

    // Update library cache
    this.libraryCache.set(library.id, {
      id: library.id,
      name: library.name,
      path: library.path,
      mediaCount: this.getMediaByLibrary(library.id).length,
      totalSize,
      lastScan: Date.now()
    });

    console.log(`Scanned ${library.name}: ${addedCount} new items`);
  }

  private async scanDirectory(dirPath: string): Promise<string[]> {
    const files: string[] = [];
    
    try {
      const entries = await readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          const subFiles = await this.scanDirectory(fullPath);
          files.push(...subFiles);
        } else if (entry.isFile()) {
          files.push(fullPath);
        }
      }
    } catch (err) {
      console.error(`Error scanning directory ${dirPath}:`, err);
    }
    
    return files;
  }

  private isMediaFile(ext: string): boolean {
    return this.VIDEO_EXTENSIONS.includes(ext) ||
           this.AUDIO_EXTENSIONS.includes(ext) ||
           this.IMAGE_EXTENSIONS.includes(ext);
  }

  private async extractMetadata(filePath: string, libraryId: string): Promise<MediaMetadata> {
    const ext = path.extname(filePath).toLowerCase();
    const fileName = path.basename(filePath);
    const title = path.basename(filePath, ext);
    
    let type: MediaMetadata['type'] = 'movie';
    if (this.AUDIO_EXTENSIONS.includes(ext)) {
      type = 'music';
    } else if (this.IMAGE_EXTENSIONS.includes(ext)) {
      type = 'photo';
    }

    // Extract year from filename if present (e.g., "Movie (2021).mp4")
    const yearMatch = fileName.match(/\((\d{4})\)/);
    const year = yearMatch ? parseInt(yearMatch[1]) : undefined;

    const stats = await stat(filePath);

    return {
      id: `media_${crypto.randomBytes(4).toString('hex')}`,
      title,
      type,
      year,
      filePath,
      fileName,
      fileSize: stats.size,
      codec: this.getCodecFromExtension(ext),
      isShared: true,
      addedAt: Date.now(),
      libraryId
    };
  }

  private getCodecFromExtension(ext: string): string {
    const codecMap: Record<string, string> = {
      '.mp4': 'H.264',
      '.mkv': 'H.265',
      '.webm': 'VP9',
      '.avi': 'MPEG-4',
      '.mp3': 'MP3',
      '.flac': 'FLAC',
      '.aac': 'AAC'
    };
    return codecMap[ext] || 'Unknown';
  }

  private loadDatabase(): void {
    try {
      if (fs.existsSync(this.dbPath)) {
        const data = fs.readFileSync(this.dbPath, 'utf-8');
        const parsed = JSON.parse(data);
        this.mediaDatabase = new Map(Object.entries(parsed));
      }
    } catch (err) {
      console.error('Error loading media database:', err);
    }
  }

  private saveDatabase(): void {
    try {
      const data = Object.fromEntries(this.mediaDatabase);
      fs.writeFileSync(
        this.dbPath,
        JSON.stringify(data, null, 2),
        'utf-8'
      );
    } catch (err) {
      console.error('Error saving media database:', err);
    }
  }

  getLibraryStats(libraryId: string): LibraryMetadata | null {
    return this.libraryCache.get(libraryId) || null;
  }
}
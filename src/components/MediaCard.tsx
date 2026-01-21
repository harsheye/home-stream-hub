import { MediaItem } from '@/types/media';
import { PlayCircleIcon } from '@/components/icons/MediaIcons';
import { Star, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MediaCardProps {
  media: MediaItem;
  onPlay: (media: MediaItem) => void;
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function MediaCard({ media, onPlay }: MediaCardProps) {
  return (
    <div className="media-card group">
      {/* Thumbnail */}
      <div className="relative aspect-[2/3] overflow-hidden">
        <img 
          src={media.thumbnail} 
          alt={media.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Play overlay */}
        <div className="media-overlay">
          <Button 
            variant="glow" 
            size="lg"
            className="rounded-full w-16 h-16"
            onClick={() => onPlay(media)}
          >
            <PlayCircleIcon className="w-8 h-8" />
          </Button>
        </div>

        {/* Codec badge */}
        {media.codec && (
          <div className="absolute top-2 right-2 px-2 py-1 rounded-md glass text-xs font-mono">
            {media.codec}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-foreground truncate mb-1">{media.title}</h3>
        
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          {media.year && <span>{media.year}</span>}
          
          {media.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-warning fill-warning" />
              <span>{media.rating}</span>
            </div>
          )}
          
          {media.duration && (
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDuration(media.duration)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

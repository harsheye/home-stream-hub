import { useState } from 'react';
import { MediaItem, MediaDevice } from '@/types/media';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Maximize, Minimize, Settings, X, Subtitles, Monitor
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaPlayerProps {
  media: MediaItem | null;
  device: MediaDevice | null;
  isOpen: boolean;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function MediaPlayer({ media, device, isOpen, onClose }: MediaPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  if (!isOpen || !media || !device) return null;

  const currentTime = media.duration ? (progress / 100) * media.duration : 0;

  return (
    <div className={cn(
      "fixed inset-0 z-50 bg-black flex flex-col",
      isFullscreen ? "" : "p-4 lg:p-8"
    )}>
      {/* Header */}
      <div className={cn(
        "flex items-center justify-between p-4 transition-opacity duration-300",
        showControls ? "opacity-100" : "opacity-0"
      )}>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="font-semibold text-lg">{media.title}</h2>
            <p className="text-sm text-muted-foreground">
              Streaming from {device.name} • {device.ip}:{device.port}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon">
            <Subtitles className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Video Area */}
      <div 
        className="flex-1 relative bg-black flex items-center justify-center cursor-pointer"
        onClick={() => setIsPlaying(!isPlaying)}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        {/* Thumbnail as placeholder */}
        <img 
          src={media.thumbnail} 
          alt={media.title}
          className="max-h-full max-w-full object-contain opacity-60"
        />
        
        {/* Play overlay */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-primary/90 flex items-center justify-center glow-primary cursor-pointer hover:scale-110 transition-transform">
              <Play className="w-10 h-10 text-primary-foreground ml-1" />
            </div>
          </div>
        )}

        {/* Stream info overlay */}
        <div className="absolute top-4 right-4 glass rounded-lg px-3 py-2 flex items-center gap-2">
          <Monitor className="w-4 h-4 text-primary" />
          <span className="text-xs font-mono">
            {media.codec} • LAN Stream
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className={cn(
        "p-4 space-y-4 transition-opacity duration-300",
        showControls ? "opacity-100" : "opacity-0"
      )}>
        {/* Progress bar */}
        <div className="space-y-2">
          <Slider
            value={[progress]}
            onValueChange={([v]) => setProgress(v)}
            max={100}
            step={0.1}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground font-mono">
            <span>{formatTime(currentTime)}</span>
            <span>{media.duration ? formatTime(media.duration) : '--:--'}</span>
          </div>
        </div>

        {/* Control buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Playback controls */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon">
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button 
                variant="glow" 
                size="icon" 
                className="w-12 h-12"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5" />
                )}
              </Button>
              <Button variant="ghost" size="icon">
                <SkipForward className="w-5 h-5" />
              </Button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </Button>
              <Slider
                value={[isMuted ? 0 : volume]}
                onValueChange={([v]) => {
                  setVolume(v);
                  setIsMuted(v === 0);
                }}
                max={100}
                className="w-24"
              />
            </div>
          </div>

          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? (
              <Minimize className="w-5 h-5" />
            ) : (
              <Maximize className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

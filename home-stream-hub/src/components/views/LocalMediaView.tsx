import { useState } from 'react';
import { MediaItem } from '@/types/media';
import { MediaCard } from '@/components/MediaCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { HardDrive, Plus, Upload, Search, Grid, List, Share2, Lock, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface LocalMediaViewProps {
  localMedia: MediaItem[];
  onPlay: (media: MediaItem) => void;
  onAddMedia: (media: Partial<MediaItem>) => void;
  onToggleShare: (mediaId: string, shared: boolean) => void;
}

type ViewMode = 'grid' | 'list';

export function LocalMediaView({ localMedia, onPlay, onAddMedia, onToggleShare }: LocalMediaViewProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMedia, setNewMedia] = useState({
    title: '',
    type: 'movie' as MediaItem['type'],
    year: new Date().getFullYear(),
    isShared: true,
  });

  const filteredMedia = localMedia.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sharedCount = localMedia.filter(m => m.isShared).length;
  const privateCount = localMedia.filter(m => !m.isShared).length;

  const handleAddMedia = () => {
    if (!newMedia.title) {
      toast({
        title: "Title Required",
        description: "Please enter a title for the media.",
        variant: "destructive",
      });
      return;
    }

    onAddMedia({
      title: newMedia.title,
      type: newMedia.type,
      year: newMedia.year,
      isShared: newMedia.isShared,
      isLocal: true,
    });

    setNewMedia({
      title: '',
      type: 'movie',
      year: new Date().getFullYear(),
      isShared: true,
    });
    setShowAddModal(false);
    
    toast({
      title: "Media Added",
      description: `"${newMedia.title}" has been added to your local library.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Local Media</h1>
          <p className="text-muted-foreground">
            {localMedia.length} items • {sharedCount} shared • {privateCount} private
          </p>
        </div>
        <Button variant="glow" onClick={() => setShowAddModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Media
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <HardDrive className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground text-sm">Total</span>
          </div>
          <p className="text-2xl font-bold">{localMedia.length}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Share2 className="w-4 h-4 text-success" />
            <span className="text-muted-foreground text-sm">Shared</span>
          </div>
          <p className="text-2xl font-bold">{sharedCount}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Lock className="w-4 h-4 text-warning" />
            <span className="text-muted-foreground text-sm">Private</span>
          </div>
          <p className="text-2xl font-bold">{privateCount}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <Upload className="w-4 h-4 text-accent" />
            <span className="text-muted-foreground text-sm">Storage</span>
          </div>
          <p className="text-2xl font-bold">1.2 TB</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search local media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'glow' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'glow' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Media Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
          {filteredMedia.map((item, index) => (
            <div 
              key={item.id}
              className="animate-fade-in relative group"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <MediaCard media={item} onPlay={onPlay} />
              {/* Share Toggle Overlay */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleShare(item.id, !item.isShared);
                  }}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center transition-colors",
                    item.isShared 
                      ? "bg-success/80 text-white" 
                      : "bg-warning/80 text-white"
                  )}
                  title={item.isShared ? "Shared - Click to make private" : "Private - Click to share"}
                >
                  {item.isShared ? <Share2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredMedia.map((item, index) => (
            <div 
              key={item.id}
              className="glass-card p-4 flex items-center gap-4 animate-fade-in cursor-pointer hover:border-primary/50"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <img 
                src={item.thumbnail} 
                alt={item.title}
                className="w-16 h-24 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.year} • {item.type} • {item.codec}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => onToggleShare(item.id, !item.isShared)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors",
                    item.isShared 
                      ? "bg-success/20 text-success" 
                      : "bg-warning/20 text-warning"
                  )}
                >
                  {item.isShared ? (
                    <>
                      <Share2 className="w-4 h-4" />
                      Shared
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Private
                    </>
                  )}
                </button>
                <Button variant="ghost" size="sm" onClick={() => onPlay(item)}>
                  Play
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredMedia.length === 0 && (
        <div className="glass-card p-12 text-center">
          <HardDrive className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Local Media</h3>
          <p className="text-muted-foreground mb-6">
            Add media files to your local library to stream and share on your network.
          </p>
          <Button variant="glow" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Media
          </Button>
        </div>
      )}

      {/* Add Media Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card p-6 w-full max-w-md animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Add New Media</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowAddModal(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  placeholder="Enter media title"
                  value={newMedia.title}
                  onChange={(e) => setNewMedia(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Type</label>
                <select
                  value={newMedia.type}
                  onChange={(e) => setNewMedia(prev => ({ ...prev, type: e.target.value as MediaItem['type'] }))}
                  className="w-full h-10 px-4 rounded-lg bg-secondary border-none text-foreground"
                >
                  <option value="movie">Movie</option>
                  <option value="series">Series</option>
                  <option value="music">Music</option>
                  <option value="photo">Photo</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Year</label>
                <Input
                  type="number"
                  value={newMedia.year}
                  onChange={(e) => setNewMedia(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                />
              </div>

              <div className="flex items-center justify-between py-4 border-t border-border">
                <div>
                  <p className="font-medium">Share on Network</p>
                  <p className="text-sm text-muted-foreground">Allow other devices to access this media</p>
                </div>
                <Switch
                  checked={newMedia.isShared}
                  onCheckedChange={(checked) => setNewMedia(prev => ({ ...prev, isShared: checked }))}
                />
              </div>

              <div className="flex gap-3">
                <Button variant="glass" className="flex-1" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button variant="glow" className="flex-1" onClick={handleAddMedia}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Media
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

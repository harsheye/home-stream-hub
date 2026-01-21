import { useState } from 'react';
import { MediaItem, MediaDevice, MediaLibrary } from '@/types/media';
import { MediaCard } from '@/components/MediaCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FilmIcon } from '@/components/icons/MediaIcons';
import { Search, Grid, List, Plus, FolderPlus, X, HardDrive, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface LibraryViewProps {
  media: MediaItem[];
  devices: MediaDevice[];
  libraries: MediaLibrary[];
  onPlay: (media: MediaItem) => void;
  onAddLibrary: (library: Partial<MediaLibrary>) => void;
  onAddMedia: (media: Partial<MediaItem>) => void;
}

type ViewMode = 'grid' | 'list';
type FilterType = 'all' | 'movie' | 'series' | 'music' | 'photo';
type LibraryFilter = 'all' | 'local' | 'network' | string;

export function LibraryView({ media, devices, libraries, onPlay, onAddLibrary, onAddMedia }: LibraryViewProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>('all');
  const [showAddLibrary, setShowAddLibrary] = useState(false);
  const [showAddMedia, setShowAddMedia] = useState(false);
  const [newLibrary, setNewLibrary] = useState({ name: '', path: '' });
  const [newMedia, setNewMedia] = useState({
    title: '',
    type: 'movie' as MediaItem['type'],
    year: new Date().getFullYear(),
    isShared: true,
  });

  const filteredMedia = media.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesLibrary = libraryFilter === 'all' || 
      (libraryFilter === 'local' && item.isLocal) ||
      (libraryFilter === 'network' && !item.isLocal) ||
      item.deviceId === libraryFilter;
    return matchesSearch && matchesType && matchesLibrary;
  });

  const filterButtons: { type: FilterType; label: string }[] = [
    { type: 'all', label: 'All' },
    { type: 'movie', label: 'Movies' },
    { type: 'series', label: 'Series' },
    { type: 'music', label: 'Music' },
    { type: 'photo', label: 'Photos' },
  ];

  const handleAddLibrary = () => {
    if (!newLibrary.name || !newLibrary.path) {
      toast({
        title: "Required Fields",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }
    onAddLibrary({ name: newLibrary.name, path: newLibrary.path, isLocal: true });
    setNewLibrary({ name: '', path: '' });
    setShowAddLibrary(false);
    toast({
      title: "Library Added",
      description: `"${newLibrary.name}" has been added.`,
    });
  };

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
    setShowAddMedia(false);
    toast({
      title: "Media Added",
      description: `"${newMedia.title}" has been added.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Media Library</h1>
          <p className="text-muted-foreground">
            {filteredMedia.length} items across {devices.filter(d => d.isAuthenticated).length + 1} sources
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="glass" onClick={() => setShowAddLibrary(true)}>
            <FolderPlus className="w-4 h-4 mr-2" />
            Add Library
          </Button>
          <Button variant="glow" onClick={() => setShowAddMedia(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Media
          </Button>
        </div>
      </div>

      {/* Library Sources */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={libraryFilter === 'all' ? 'glow' : 'glass'}
            size="sm"
            onClick={() => setLibraryFilter('all')}
          >
            All Sources
          </Button>
          <Button
            variant={libraryFilter === 'local' ? 'glow' : 'glass'}
            size="sm"
            onClick={() => setLibraryFilter('local')}
            className="flex items-center gap-2"
          >
            <HardDrive className="w-3 h-3" />
            Your Library
          </Button>
          <Button
            variant={libraryFilter === 'network' ? 'glow' : 'glass'}
            size="sm"
            onClick={() => setLibraryFilter('network')}
            className="flex items-center gap-2"
          >
            <Share2 className="w-3 h-3" />
            Network
          </Button>
          {devices.filter(d => d.isAuthenticated).map(device => (
            <Button
              key={device.id}
              variant={libraryFilter === device.id ? 'glow' : 'glass'}
              size="sm"
              onClick={() => setLibraryFilter(device.id)}
            >
              {device.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-card p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* View Mode */}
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

        {/* Type Filters */}
        <div className="flex flex-wrap gap-2">
          {filterButtons.map(({ type, label }) => (
            <Button
              key={type}
              variant={filterType === type ? 'glow' : 'glass'}
              size="sm"
              onClick={() => setFilterType(type)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
          {filteredMedia.map((item, index) => (
            <div 
              key={item.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <MediaCard media={item} onPlay={onPlay} />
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
              onClick={() => onPlay(item)}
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
              <div className="flex items-center gap-2">
                {item.isLocal ? (
                  <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">Local</span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {devices.find(d => d.id === item.deviceId)?.name}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredMedia.length === 0 && (
        <div className="glass-card p-12 text-center">
          <FilmIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Media Found</h3>
          <p className="text-muted-foreground">
            {searchQuery 
              ? 'Try adjusting your search or filters'
              : 'Add media to your library or connect to network devices'
            }
          </p>
        </div>
      )}

      {/* Add Library Modal */}
      {showAddLibrary && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card p-6 w-full max-w-md animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Add New Library</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowAddLibrary(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Library Name</label>
                <Input
                  placeholder="e.g., Movies, TV Shows"
                  value={newLibrary.name}
                  onChange={(e) => setNewLibrary(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Path</label>
                <Input
                  placeholder="/home/user/Movies"
                  value={newLibrary.path}
                  onChange={(e) => setNewLibrary(prev => ({ ...prev, path: e.target.value }))}
                  className="font-mono"
                />
              </div>
              <div className="flex gap-3">
                <Button variant="glass" className="flex-1" onClick={() => setShowAddLibrary(false)}>
                  Cancel
                </Button>
                <Button variant="glow" className="flex-1" onClick={handleAddLibrary}>
                  <FolderPlus className="w-4 h-4 mr-2" />
                  Add Library
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Media Modal */}
      {showAddMedia && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card p-6 w-full max-w-md animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">Add New Media</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowAddMedia(false)}>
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
              <div className="flex gap-3">
                <Button variant="glass" className="flex-1" onClick={() => setShowAddMedia(false)}>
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

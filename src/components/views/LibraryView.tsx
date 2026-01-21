import { useState } from 'react';
import { MediaItem, MediaDevice } from '@/types/media';
import { MediaCard } from '@/components/MediaCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FilmIcon } from '@/components/icons/MediaIcons';
import { Search, Filter, Grid, List, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LibraryViewProps {
  media: MediaItem[];
  devices: MediaDevice[];
  onPlay: (media: MediaItem) => void;
}

type ViewMode = 'grid' | 'list';
type FilterType = 'all' | 'movie' | 'series' | 'music' | 'photo';

export function LibraryView({ media, devices, onPlay }: LibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [selectedDevice, setSelectedDevice] = useState<string>('all');

  const filteredMedia = media.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesDevice = selectedDevice === 'all' || item.deviceId === selectedDevice;
    return matchesSearch && matchesType && matchesDevice;
  });

  const filterButtons: { type: FilterType; label: string }[] = [
    { type: 'all', label: 'All' },
    { type: 'movie', label: 'Movies' },
    { type: 'series', label: 'Series' },
    { type: 'music', label: 'Music' },
    { type: 'photo', label: 'Photos' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Media Library</h1>
          <p className="text-muted-foreground">
            {filteredMedia.length} items across {devices.filter(d => d.isAuthenticated).length} devices
          </p>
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

          {/* Device Filter */}
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="h-10 px-4 rounded-lg bg-secondary border-none text-foreground"
          >
            <option value="all">All Devices</option>
            {devices.filter(d => d.isAuthenticated).map(device => (
              <option key={device.id} value={device.id}>{device.name}</option>
            ))}
          </select>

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
              <div className="text-sm text-muted-foreground">
                {devices.find(d => d.id === item.deviceId)?.name}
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
              : 'Connect and authenticate devices to see their media libraries'
            }
          </p>
        </div>
      )}
    </div>
  );
}

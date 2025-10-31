import React, { useState, useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from './ui/utils';

interface Photo {
  id: string;
  url: string;
  timestamp: string;
}

interface PhotoUploaderProps {
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  maxPhotos?: number;
  className?: string;
}

export function PhotoUploader({ photos, onChange, maxPhotos = 5, className }: PhotoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos: Photo[] = [];
    const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    Array.from(files).forEach((file, index) => {
      if (photos.length + newPhotos.length < maxPhotos) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const url = event.target?.result as string;
          newPhotos.push({
            id: `photo-${Date.now()}-${index}`,
            url,
            timestamp: now
          });

          if (newPhotos.length === files.length || photos.length + newPhotos.length >= maxPhotos) {
            onChange([...photos, ...newPhotos]);
          }
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removePhoto = (id: string) => {
    onChange(photos.filter(p => p.id !== id));
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap gap-3">
        {photos.map((photo) => (
          <div key={photo.id} className="relative w-24 h-24 rounded-lg overflow-hidden bg-muted">
            <img src={photo.url} alt="Upload" className="w-full h-full object-cover" />
            <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white px-2 py-1">
              {photo.timestamp}
            </div>
            <button
              onClick={() => removePhoto(photo.id)}
              className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
              aria-label="Remove photo"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        
        {photos.length < maxPhotos && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-24 h-24 rounded-lg border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center gap-1 bg-muted/50 hover:bg-muted transition-colors"
          >
            <Camera className="h-6 w-6 text-muted-foreground" />
            <span className="text-muted-foreground">Add</span>
          </button>
        )}
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        capture="environment"
      />
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Sparkles,
  CalendarDays,
  Trash2,
  Lock,
  Eye,
  X,
  Heart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const STORAGE_KEY = 'zoro:progress:photos';
const MAX_PHOTOS = 12;
const COMPRESSION_QUALITY = 0.7;
const MAX_DIMENSION = 800; // resize down to keep localStorage manageable

interface ProgressPhoto {
  id: string;
  takenAt: string; // ISO date
  dataUrl: string; // compressed JPEG base64
  note?: string;
}

/** Resize and compress an image file before storing. Keeps localStorage tiny. */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height && width > MAX_DIMENSION) {
          height = Math.round((height * MAX_DIMENSION) / width);
          width = MAX_DIMENSION;
        } else if (height >= width && height > MAX_DIMENSION) {
          width = Math.round((width * MAX_DIMENSION) / height);
          height = MAX_DIMENSION;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', COMPRESSION_QUALITY));
      };
      img.onerror = () => reject(new Error('Could not load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

const ProgressPhotos: React.FC = () => {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<ProgressPhoto[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProgressPhoto[]) : [];
    } catch {
      return [];
    }
  });

  const [previewPhoto, setPreviewPhoto] = useState<ProgressPhoto | null>(null);
  const [comparePhoto, setComparePhoto] = useState<ProgressPhoto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
    } catch (e) {
      console.warn('Could not persist photos — likely quota exceeded', e);
    }
  }, [photos]);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // reset input
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    try {
      const dataUrl = await compressImage(file);
      const newPhoto: ProgressPhoto = {
        id: `photo-${Date.now()}`,
        takenAt: new Date().toISOString(),
        dataUrl,
      };
      setPhotos(prev => [newPhoto, ...prev].slice(0, MAX_PHOTOS));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this photo? This cannot be undone.')) return;
    setPhotos(prev => prev.filter(p => p.id !== id));
    if (previewPhoto?.id === id) setPreviewPhoto(null);
  };

  // Sorted oldest → newest for "first vs latest" comparison
  const oldestPhoto = photos.length > 1 ? photos[photos.length - 1] : null;
  const latestPhoto = photos.length > 0 ? photos[0] : null;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-primary" />
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            Progress Photos
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Photos show what blood tests cannot — energy, posture, presence. Take one weekly.
        </p>
      </div>

      {/* ✨ Premium "Healing Window" style banner — Progress Wisdom */}
      <div className="relative rounded-[20px] overflow-hidden border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#FDF3DC] to-[#FDF3DC] p-5">
        <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C9963A]/20 to-[#C8E0CE]/30 blur-2xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="h-3.5 w-3.5 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
              The Wisdom of Visual Progress
            </span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <CalendarDays className="h-5 w-5 text-[#C9963A] self-center" />
            <p className="font-display text-xl sm:text-2xl font-bold leading-none tracking-tight bg-gradient-to-r from-[#C9963A] via-[#2D5A3D] to-[#1A3D28] bg-clip-text text-transparent">
              12 weeks <span className="text-[#C9963A] mx-0.5">·</span> Honest reflection
            </p>
          </div>
          <p className="text-[12.5px] text-foreground/80 leading-snug italic">
            Take one photo a week — same time, same light, same pose. The body
            heals slower than scales show. Your posture will straighten before your
            weight shifts.
          </p>
          <div className="mt-2.5 flex items-center gap-1.5">
            <Heart className="h-3 w-3 text-red-600" />
            <p className="text-[12px] font-semibold text-red-800">
              Compare with kindness
              <span className="font-normal text-muted-foreground"> — not judgment.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileSelected}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* Compare hero — first vs latest */}
      {oldestPhoto && latestPhoto && oldestPhoto.id !== latestPhoto.id && (
        <Card className="tint-emerald">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Side by side</CardTitle>
              <Badge variant="outline" className="text-[12px] bg-white/70">
                {photos.length} photos
              </Badge>
            </div>
            <CardDescription>
              First photo and your latest — gentle reflection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="aspect-square rounded-lg overflow-hidden border-2 border-[#E8F2EB] bg-white/40">
                  <img
                    src={oldestPhoto.dataUrl}
                    alt="First photo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[12px] font-semibold text-center text-muted-foreground">
                  First · {formatDate(oldestPhoto.takenAt)}
                </p>
              </div>
              <div className="space-y-1.5">
                <div className="aspect-square rounded-lg overflow-hidden border-2 border-[#C8E0CE] bg-white/40 ring-2 ring-[#E8F2EB]">
                  <img
                    src={latestPhoto.dataUrl}
                    alt="Latest photo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[12px] font-semibold text-center text-[#1A3D28]">
                  Latest · {formatDate(latestPhoto.takenAt)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add photo card */}
      <Card className="tint-amber">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-[#C9963A]" />
              <CardTitle className="text-lg">Add this week's photo</CardTitle>
            </div>
            <span className="flex items-center gap-1 text-[12px] text-muted-foreground">
              <Lock className="h-3 w-3" />
              On device only
            </span>
          </div>
          <CardDescription>
            Photos stay on your device — never uploaded. Compressed and stored
            locally.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              onClick={() => cameraInputRef.current?.click()}
              disabled={isProcessing || photos.length >= MAX_PHOTOS}
              className="bg-[#C9963A] hover:bg-[#A07830] text-white w-full sm:w-auto"
            >
              <Camera className="h-4 w-4 mr-2" />
              Take photo
            </Button>
            <Button
              onClick={() => galleryInputRef.current?.click()}
              disabled={isProcessing || photos.length >= MAX_PHOTOS}
              variant="outline"
              className="bg-white/70 w-full sm:w-auto"
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              From gallery
            </Button>
          </div>
          {error && <p className="text-[12px] text-red-600 mt-2">{error}</p>}
          {photos.length >= MAX_PHOTOS && (
            <p className="text-[12px] text-muted-foreground mt-2 italic">
              Maximum {MAX_PHOTOS} photos. Delete an older one to add a new photo.
            </p>
          )}
        </CardContent>
      </Card>

      {/* All photos grid */}
      {photos.length > 0 ? (
        <Card className="tint-sepia">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Your timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {photos.map(photo => (
                <button
                  key={photo.id}
                  onClick={() => setPreviewPhoto(photo)}
                  className="group relative aspect-square rounded-lg overflow-hidden border bg-white/40 hover:ring-2 hover:ring-primary transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={photo.dataUrl}
                    alt={`Progress on ${formatDate(photo.takenAt)}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-1.5">
                    <p className="text-[9.5px] font-semibold text-white truncate">
                      {formatDate(photo.takenAt)}
                    </p>
                  </div>
                  <div className="absolute inset-0 grid place-items-center bg-black/0 group-hover:bg-black/20 transition">
                    <Eye className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition" />
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="tint-sepia">
          <CardContent className="py-10 text-center">
            <Camera className="h-10 w-10 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm font-semibold">No photos yet</p>
            <p className="text-[12px] text-muted-foreground mt-1">
              Your first photo becomes the foundation for every gentle comparison ahead.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Preview / detail dialog */}
      <Dialog
        open={previewPhoto !== null}
        onOpenChange={open => {
          if (!open) {
            setPreviewPhoto(null);
            setComparePhoto(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          {previewPhoto && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  {formatDate(previewPhoto.takenAt)}
                </DialogTitle>
              </DialogHeader>
              {comparePhoto ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-center mb-1.5 text-muted-foreground">
                      {formatDate(comparePhoto.takenAt)}
                    </p>
                    <img
                      src={comparePhoto.dataUrl}
                      alt="Comparison"
                      className="rounded-lg border w-full max-h-[60vh] object-contain bg-muted"
                    />
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-center mb-1.5 text-[#1A3D28]">
                      {formatDate(previewPhoto.takenAt)}
                    </p>
                    <img
                      src={previewPhoto.dataUrl}
                      alt="Latest"
                      className="rounded-lg border-2 border-[#C8E0CE] w-full max-h-[60vh] object-contain bg-muted"
                    />
                  </div>
                </div>
              ) : (
                <img
                  src={previewPhoto.dataUrl}
                  alt={`Progress on ${formatDate(previewPhoto.takenAt)}`}
                  className="rounded-lg border w-full max-h-[70vh] object-contain bg-muted"
                />
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                {photos.length > 1 && !comparePhoto && (
                  <select
                    onChange={e => {
                      const id = e.target.value;
                      const p = photos.find(x => x.id === id);
                      if (p) setComparePhoto(p);
                    }}
                    className="text-[12px] border rounded px-2 py-1.5 bg-card flex-1 min-w-[150px]"
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Compare with...
                    </option>
                    {photos
                      .filter(p => p.id !== previewPhoto.id)
                      .map(p => (
                        <option key={p.id} value={p.id}>
                          {formatDate(p.takenAt)}
                        </option>
                      ))}
                  </select>
                )}
                {comparePhoto && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setComparePhoto(null)}
                  >
                    <X className="h-3.5 w-3.5 mr-1" />
                    Stop comparing
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(previewPhoto.id)}
                  className="text-red-600 hover:text-red-700 ml-auto"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Delete
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProgressPhotos;

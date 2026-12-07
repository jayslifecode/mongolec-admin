"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Loader2, Plus, RotateCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePresignedUpload } from "@/hooks/use-presigned-upload";
import { entriesFromUrls, uploadGallery, type GalleryEntry } from "@/lib/gallery-entries";
import { IMAGE_ACCEPT, imageFileError } from "@/lib/image-file";
import { moveItem, removeAt, replaceAt } from "@/lib/list";
import { readAsDataUrl, rotateImage } from "@/lib/rotate-image";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const DEFAULT_MAX_IMAGES = 10;

interface MultiImageUploadProps {
  initialUrls?: string[];
  className?: string;
  maxImages?: number;
  disabled?: boolean;
  /** Told while photos are being read or rotated, so the form can wait before saving. */
  onBusyChange?: (busy: boolean) => void;
}

export interface MultiImageUploadRef {
  /** Uploads new and rotated photos, then returns every URL in the order shown. Throws if an upload fails. */
  uploadImages: () => Promise<string[]>;
}

/**
 * A list of photos (a rally gallery): add several at once, put them in order, turn sideways ones
 * and remove them. Nothing is uploaded until the form saves (`uploadImages`).
 */
export const MultiImageUpload = forwardRef<MultiImageUploadRef, MultiImageUploadProps>(
  ({ initialUrls = [], className, maxImages = DEFAULT_MAX_IMAGES, disabled = false, onBusyChange }, ref) => {
    const [entries, setEntries] = useState<GalleryEntry[]>(() => entriesFromUrls(initialUrls));
    const [rotatingId, setRotatingId] = useState<string | null>(null);
    const [reading, setReading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadFile = usePresignedUpload();
    const busy = reading || rotatingId !== null;

    useEffect(() => {
      onBusyChange?.(busy);
    }, [busy, onBusyChange]);

    useImperativeHandle(
      ref,
      () => ({
        uploadImages: async () => {
          const result = await uploadGallery(entries, uploadFile);
          setEntries(result.entries);
          return result.urls;
        },
      }),
      [entries, uploadFile]
    );

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (fileInputRef.current) fileInputRef.current.value = "";
      const room = Math.max(0, maxImages - entries.length);
      if (files.length > room) toast.error(`A gallery holds up to ${maxImages} photos; ${files.length - room} not added.`);

      // Adding stays locked while the photos are read, so a second pick cannot pass the limit
      // and the form cannot save without them.
      setReading(true);
      const added: GalleryEntry[] = [];
      try {
        for (const file of files.slice(0, room)) {
          const problem = imageFileError(file) ?? (file.size > MAX_FILE_BYTES ? "It is larger than 10MB." : null);
          if (problem) {
            toast.error(`${file.name}: ${problem}`);
            continue;
          }
          try {
            added.push({ id: `new-${crypto.randomUUID()}`, url: null, file, preview: await readAsDataUrl(file) });
          } catch {
            toast.error(`${file.name}: the photo could not be read.`);
          }
        }
      } finally {
        setEntries((prev) => [...prev, ...added]);
        setReading(false);
      }
    };

    const handleRotate = async (entry: GalleryEntry) => {
      setRotatingId(entry.id);
      try {
        const file = await rotateImage(entry.preview, 1);
        const preview = await readAsDataUrl(file);
        setEntries((prev) => {
          const index = prev.findIndex((e) => e.id === entry.id);
          return index < 0 ? prev : replaceAt(prev, index, { id: entry.id, url: null, file, preview });
        });
      } catch (error: unknown) {
        toast.error(error instanceof Error ? `Couldn't rotate the photo: ${error.message}` : "Couldn't rotate the photo");
      } finally {
        setRotatingId(null);
      }
    };

    const move = (index: number, delta: number) => setEntries((prev) => moveItem(prev, index, delta));
    const remove = (index: number) => setEntries((prev) => removeAt(prev, index));
    const locked = disabled || busy;
    const canAddMore = !disabled && entries.length < maxImages;

    return (
      <div className={cn("space-y-3", className)}>
        <ol className="flex flex-wrap gap-3" aria-label="Gallery photos">
          {entries.map((entry, index) => {
            const position = index + 1;
            return (
              <li key={entry.id} className="w-36 space-y-1.5">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border bg-muted">
                  <Image
                    src={entry.preview}
                    alt={`Gallery photo ${position}`}
                    fill
                    sizes="144px"
                    className="object-cover"
                    unoptimized={entry.preview.startsWith("data:")}
                  />
                  <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 text-xs font-medium text-white">
                    {position}
                  </span>
                  {entry.file && (
                    <span className="absolute bottom-1.5 left-1.5 rounded bg-black/60 px-1.5 text-[10px] text-white">
                      Not saved yet
                    </span>
                  )}
                  {rotatingId === entry.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <Loader2 className="h-6 w-6 animate-spin text-white" aria-hidden="true" />
                    </div>
                  )}
                </div>
                {!disabled && (
                  <div className="flex items-center justify-between gap-1">
                    <Button type="button" variant="outline" size="icon" className="h-7 w-7" aria-label={`Move photo ${position} earlier`}
                      onClick={() => move(index, -1)} disabled={locked || index === 0}>
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="outline" size="icon" className="h-7 w-7" aria-label={`Move photo ${position} later`}
                      onClick={() => move(index, 1)} disabled={locked || index === entries.length - 1}>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="outline" size="icon" className="h-7 w-7" aria-label={`Rotate photo ${position}`}
                      onClick={() => handleRotate(entry)} disabled={locked}>
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="outline" size="icon" className="h-7 w-7 text-destructive" aria-label={`Remove photo ${position}`}
                      onClick={() => remove(index)} disabled={locked}>
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </li>
            );
          })}

          {canAddMore && (
            <li className="w-36">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={locked}
                className={cn(
                  "flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed",
                  "transition-colors hover:border-primary hover:bg-muted/50",
                  "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                  locked && "cursor-not-allowed opacity-50"
                )}
              >
                {reading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden="true" />
                ) : (
                  <Plus className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                )}
                <span className="text-xs text-muted-foreground">{reading ? "Adding…" : "Add photos"}</span>
              </button>
            </li>
          )}
        </ol>

        <input
          ref={fileInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          onChange={handleFileChange}
          className="hidden"
          disabled={locked}
        />

        <p className="text-xs text-muted-foreground">
          {entries.length === 0 ? "No gallery photos yet." : `${entries.length} of ${maxImages} photos.`} JPG, PNG or WebP, up to
          10MB each. New photos upload when you save.
        </p>
      </div>
    );
  }
);

MultiImageUpload.displayName = "MultiImageUpload";

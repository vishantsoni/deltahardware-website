'use client';

import React, { useId, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import { PRESET_HARDWARE_IMAGES } from '@/lib/hardware-data';
import { HardwareImage } from '@/components/HardwareImage';

interface ImagePickerFieldProps {
  label?: string;
  value: string;
  onChange: (nextSrc: string) => void;
  compact?: boolean;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser canvas is unavailable.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        if (dataUrl.length > 740_000) {
          const smaller = canvas.toDataURL('image/jpeg', 0.65);
          resolve(smaller);
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ImagePickerField({
  label,
  value,
  onChange,
  compact = false,
}: ImagePickerFieldProps) {
  const inputId = useId();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const isUploadedDataUri = value.startsWith('data:image/');
  const isPreset = PRESET_HARDWARE_IMAGES.some((p) => p.src === value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      setUploadError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    setUploadError(null);
    setProcessing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      onChange(compressed);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to process uploaded image.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span className="font-label text-label-sm text-light-on-surface">
          {label}
        </span>
      )}

      <div className={`flex items-start gap-3 ${compact ? 'flex-row' : 'flex-col sm:flex-row'}`}>
        <div
          className={`relative rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container shrink-0 ${
            compact ? 'w-16 h-16' : 'w-20 h-20'
          }`}
        >
          {value ? (
            <HardwareImage
              src={value}
              alt={label || 'Variant image preview'}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-light-on-surface-variant">
              <ImagePlus className="w-5 h-5" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm hover:bg-light-surface-container cursor-pointer transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{processing ? 'Processing...' : 'Upload Photo'}</span>
              <input
                id={inputId}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void handleFileChange(e)}
                className="sr-only"
              />
            </label>

            <select
              aria-label="Choose studio hardware photo preset"
              value={isPreset ? value : ''}
              onChange={(e) => {
                if (e.target.value) {
                  setUploadError(null);
                  onChange(e.target.value);
                }
              }}
              className="flex-1 min-w-[150px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            >
              <option value="">Studio presets...</option>
              {PRESET_HARDWARE_IMAGES.map((preset) => (
                <option key={preset.src} value={preset.src}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          {isUploadedDataUri ? (
            <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-md bg-light-secondary-container/60 text-light-on-secondary-container font-mono text-mono-sm">
              <span className="truncate">Custom uploaded image (saved in MySQL)</span>
              <button
                type="button"
                onClick={() => onChange(PRESET_HARDWARE_IMAGES[0].src)}
                className="underline shrink-0 hover:opacity-80"
              >
                Reset
              </button>
            </div>
          ) : (
            <input
              type="text"
              value={value}
              onChange={(e) => {
                setUploadError(null);
                onChange(e.target.value);
              }}
              placeholder="/assets/hardware/... or https://..."
              className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
            />
          )}

          {uploadError && (
            <p className="text-body-md text-light-error" role="alert">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

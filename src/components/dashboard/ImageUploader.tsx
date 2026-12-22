"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ImagePlus, Link2, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { ProductImage } from "@/components/product/ProductImage";
import { Button } from "@/components/ui/Button";
import type { ImageUploads } from "@/hooks/useImageUploads";
import { ApiError, getErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { IMAGE_TYPES, MAX_IMAGE_MB, imageFileError, imageUrlError } from "@/lib/imageFile";

const iconButton =
  "flex size-9 items-center justify-center rounded-full bg-white/95 text-ink shadow hover:bg-brand-50 disabled:opacity-50";

/**
 * Uploads images through the API with a local preview, and lets each one be replaced,
 * removed or made the main image. An image address can be entered instead, so products can
 * still be managed when uploads are not configured on the server.
 */
export function ImageUploader({
  label,
  value,
  onChange,
  onBusyChange,
  uploads,
  max = 1,
  error,
}: {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  /** Lets the form disable saving while an upload is running. */
  onBusyChange?: (busy: boolean) => void;
  uploads: ImageUploads;
  max?: number;
  error?: string;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const replaceIndex = useRef<number | null>(null);
  const [preview, setPreview] = useState<{ url: string; index: number | null } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [dragging, setDragging] = useState(false);
  const busy = preview !== null;
  const full = value.length >= max;

  useEffect(() => {
    const url = preview?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [preview]);

  const place = (url: string, index: number | null) => {
    if (index === null) {
      onChange([...value, url]);
      return;
    }
    uploads.discard(value[index]);
    onChange(value.map((current, i) => (i === index ? url : current)));
  };

  const start = async (file: File | undefined, index: number | null) => {
    if (!file || busy) return;
    const invalid = imageFileError(file);
    setProblem(invalid);
    if (invalid) return;

    setPreview({ url: URL.createObjectURL(file), index });
    onBusyChange?.(true);
    try {
      place(await uploads.upload(file), index);
    } catch (failure) {
      setProblem(
        failure instanceof ApiError && failure.code === "UPLOADS_NOT_CONFIGURED"
          ? "Image upload is not set up on the server yet. Add an image address below instead."
          : getErrorMessage(failure, "The image could not be uploaded."),
      );
    } finally {
      setPreview(null);
      onBusyChange?.(false);
    }
  };

  const pick = (index: number | null) => {
    replaceIndex.current = index;
    input.current?.click();
  };

  const addAddress = () => {
    const url = address.trim();
    const invalid = imageUrlError(url, value);
    setProblem(invalid);
    if (invalid) return;
    place(url, max === 1 && full ? 0 : null);
    setAddress("");
  };

  const message = problem ?? error;

  return (
    <div role="group" aria-labelledby={`${id}-label`} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p id={`${id}-label`} className="text-sm font-semibold text-ink">
          {label}
        </p>
        <p className="text-xs text-muted">
          JPG, PNG, WEBP or AVIF, up to {MAX_IMAGE_MB} MB
          {max > 1 && ` · ${value.length} of ${max}`}
        </p>
      </div>

      <input
        ref={input}
        type="file"
        accept={IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        aria-label={`${label}: choose a file`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ""; // so the same file can be chosen again after an error
          void start(file, replaceIndex.current);
        }}
      />

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((url, index) => {
          const replacing = preview?.index === index;
          return (
            <li
              key={url}
              className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-cream"
            >
              <ProductImage
                key={replacing ? preview.url : url}
                src={replacing ? preview.url : url}
                alt={`${label} ${index + 1}`}
                sizes="12rem"
              />
              {replacing && <Uploading />}
              {max > 1 && index === 0 && !replacing && (
                <span className="absolute left-2 top-2 rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">
                  Main
                </span>
              )}
              <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1.5">
                {index > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onChange([url, ...value.filter((other) => other !== url)])}
                    className={iconButton}
                    aria-label={`Make image ${index + 1} the main image`}
                    title="Make main image"
                  >
                    <ArrowLeft aria-hidden className="size-4" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => pick(index)}
                  className={iconButton}
                  aria-label={`Replace image ${index + 1}`}
                  title="Replace"
                >
                  <RefreshCw aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    uploads.discard(url);
                    onChange(value.filter((other) => other !== url));
                  }}
                  className={cn(iconButton, "text-red-600")}
                  aria-label={`Remove image ${index + 1}`}
                  title="Remove"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            </li>
          );
        })}

        {preview && preview.index === null && (
          <li className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-cream">
            <ProductImage src={preview.url} alt="Preview of the new image" sizes="12rem" />
            <Uploading />
          </li>
        )}

        {!full && !busy && (
          <li>
            <button
              type="button"
              onClick={() => pick(null)}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void start(event.dataTransfer.files[0], null);
              }}
              className={cn(
                "flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-3 text-center text-sm font-semibold text-brand-700 transition",
                dragging
                  ? "border-brand-500 bg-brand-100"
                  : "border-brand-200 bg-brand-50/50 hover:border-brand-400 hover:bg-brand-50",
              )}
            >
              <ImagePlus aria-hidden className="size-6" />
              Upload image
            </button>
          </li>
        )}
      </ul>

      {(!full || max === 1) && (
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Link2
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="url"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault(); // must not submit the surrounding form
                addAddress();
              }}
              placeholder="or paste an image address: https://…"
              aria-label={`${label}: image address`}
              className="h-10 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-10!"
            disabled={busy || !address.trim()}
            onClick={addAddress}
          >
            Use
          </Button>
        </div>
      )}

      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}

function Uploading() {
  return (
    <div
      role="status"
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/75 text-sm font-semibold text-brand-800"
    >
      <LoaderCircle aria-hidden className="size-6 animate-spin" />
      Uploading…
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef } from "react";
import { uploadService } from "@/services/dashboard.service";

/**
 * Keeps track of images uploaded while a form is open, so that pictures which are never
 * saved do not stay behind in storage. Wrap the save in `keep()`, and call `unkeep()` if it
 * fails. The API refuses to delete an image that any record uses, so this is always safe.
 */
export function useImageUploads() {
  const pending = useRef(new Set<string>());
  const kept = useRef(false);
  const open = useRef(true);

  const discard = useCallback((url: string) => {
    if (!pending.current.delete(url)) return;
    uploadService.discardImage(url).catch(() => {
      // Cleanup only: an orphaned file is harmless and must not disturb the form.
    });
  }, []);

  const upload = useCallback(
    async (file: File) => {
      const { data } = await uploadService.uploadImage(file);
      pending.current.add(data.image.url);
      if (!open.current) discard(data.image.url); // the form was closed during the upload
      return data.image.url;
    },
    [discard],
  );

  useEffect(() => {
    const uploads = pending.current;
    open.current = true;
    return () => {
      open.current = false;
      if (!kept.current) [...uploads].forEach(discard);
    };
  }, [discard]);

  return {
    upload,
    discard,
    keep: useCallback(() => {
      kept.current = true;
    }, []),
    unkeep: useCallback(() => {
      kept.current = false;
    }, []),
  };
}

export type ImageUploads = ReturnType<typeof useImageUploads>;

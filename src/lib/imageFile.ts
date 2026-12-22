/** Mirrors the API's upload rules for immediate feedback; the server checks again. */
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_IMAGE_MB = 5;

/** Why this file cannot be uploaded, or null when it looks fine. */
export const imageFileError = (file: { type: string; size: number }): string | null => {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Choose a JPG, PNG, WEBP or AVIF image.";
  }
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
    return `Images must be ${MAX_IMAGE_MB} MB or smaller.`;
  }
  return null;
};

/** Why this address cannot be used as an image, or null when it looks fine. */
export const imageUrlError = (value: string, existing: string[] = []): string | null => {
  if (!URL.canParse(value) || new URL(value).protocol !== "https:") {
    return "Enter a full image address that starts with https://";
  }
  if (value.length > 2048) return "This address is too long.";
  return existing.includes(value) ? "This image is already added." : null;
};

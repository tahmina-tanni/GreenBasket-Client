/**
 * Requests to /api/v1 reach the API from this app's servers, so the API sees this app's
 * address for every visitor. To keep rate limits per visitor, the proxy passes the visitor's
 * IP in these headers, signed with VISITOR_IP_SECRET (shared with the API, server-side only).
 * The API believes the IP only when the signature is valid and fresh.
 */
export const VISITOR_IP_HEADER = "x-gb-visitor-ip";
export const VISITOR_SIGNATURE_HEADER = "x-gb-visitor-signature";

const encoder = new TextEncoder();

const base64Url = (bytes: ArrayBuffer): string => {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/** `<unix seconds>.<base64url HMAC-SHA256 of "<ip>|<unix seconds>">`, as the API expects. */
export const signVisitorIp = async (
  ip: string,
  timestamp: number,
  secret: string,
): Promise<string> => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${ip}|${timestamp}`));
  return `${timestamp}.${base64Url(mac)}`;
};

/**
 * The visitor's IP as reported by the hosting platform. Only call this where the platform
 * overwrites these headers (Vercel does, to prevent spoofing); elsewhere they are untrusted.
 */
export const platformVisitorIp = (headers: Headers): string | null => {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0];
  return ip?.trim() || null;
};

/**
 * Headers for the forwarded API request: visitor headers sent by the browser are always
 * removed, and a signed visitor IP is added only when signing is possible.
 */
export const withSignedVisitor = async (
  incoming: Headers,
  options: { secret?: string; trustPlatformIp: boolean; now?: number },
): Promise<Headers> => {
  const headers = new Headers(incoming);
  headers.delete(VISITOR_IP_HEADER);
  headers.delete(VISITOR_SIGNATURE_HEADER);

  const ip = options.trustPlatformIp ? platformVisitorIp(incoming) : null;
  if (!options.secret || !ip) return headers;

  const timestamp = Math.floor((options.now ?? Date.now()) / 1000);
  headers.set(VISITOR_IP_HEADER, ip);
  headers.set(VISITOR_SIGNATURE_HEADER, await signVisitorIp(ip, timestamp, options.secret));
  return headers;
};

import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import {
  platformVisitorIp,
  signVisitorIp,
  VISITOR_IP_HEADER,
  VISITOR_SIGNATURE_HEADER,
  withSignedVisitor,
} from "../src/lib/visitorSignature.ts";

const SECRET = "visitor-secret-for-tests-0123456789-abcdef";
const NOW = 1_800_000_000_000;

/** The API's formula (greenbasket-server clientIdentity.ts), computed with Node's crypto. */
const serverSignature = (ip, timestamp, secret) =>
  `${timestamp}.${createHmac("sha256", secret).update(`${ip}|${timestamp}`).digest("base64url")}`;

test("the signature matches the one the API computes", async () => {
  for (const ip of ["198.51.100.7", "2001:db8::42"]) {
    assert.equal(
      await signVisitorIp(ip, 1_800_000_000, SECRET),
      serverSignature(ip, 1_800_000_000, SECRET),
    );
  }
});

test("the platform's visitor IP is read from x-real-ip, then the first x-forwarded-for entry", () => {
  assert.equal(
    platformVisitorIp(new Headers({ "x-real-ip": "198.51.100.7", "x-forwarded-for": "10.0.0.1" })),
    "198.51.100.7",
  );
  assert.equal(
    platformVisitorIp(new Headers({ "x-forwarded-for": "198.51.100.8, 10.0.0.1" })),
    "198.51.100.8",
  );
  assert.equal(platformVisitorIp(new Headers()), null);
});

test("on the platform with a secret, the forwarded request carries a signed visitor IP", async () => {
  const headers = await withSignedVisitor(
    new Headers({ "x-real-ip": "198.51.100.7", cookie: "a=b" }),
    {
      secret: SECRET,
      trustPlatformIp: true,
      now: NOW,
    },
  );
  assert.equal(headers.get(VISITOR_IP_HEADER), "198.51.100.7");
  assert.equal(
    headers.get(VISITOR_SIGNATURE_HEADER),
    serverSignature("198.51.100.7", NOW / 1000, SECRET),
  );
  assert.equal(headers.get("cookie"), "a=b");
});

test("visitor headers sent by the browser are always removed, never passed on", async () => {
  const spoofed = new Headers({
    "x-real-ip": "198.51.100.7",
    [VISITOR_IP_HEADER]: "6.6.6.6",
    [VISITOR_SIGNATURE_HEADER]: "1800000000.forged",
  });
  const signedOnPlatform = await withSignedVisitor(spoofed, {
    secret: SECRET,
    trustPlatformIp: true,
    now: NOW,
  });
  assert.equal(signedOnPlatform.get(VISITOR_IP_HEADER), "198.51.100.7");
  assert.notEqual(signedOnPlatform.get(VISITOR_SIGNATURE_HEADER), "1800000000.forged");

  for (const options of [
    { secret: undefined, trustPlatformIp: true },
    { secret: SECRET, trustPlatformIp: false },
  ]) {
    const headers = await withSignedVisitor(spoofed, { ...options, now: NOW });
    assert.equal(headers.get(VISITOR_IP_HEADER), null);
    assert.equal(headers.get(VISITOR_SIGNATURE_HEADER), null);
  }
});

test("off the platform, client-supplied forwarding headers are not trusted for signing", async () => {
  const headers = await withSignedVisitor(new Headers({ "x-forwarded-for": "6.6.6.6" }), {
    secret: SECRET,
    trustPlatformIp: false,
    now: NOW,
  });
  assert.equal(headers.get(VISITOR_IP_HEADER), null);
});

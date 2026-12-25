import assert from "node:assert/strict";
import test from "node:test";
import { CLOUD_MANIFEST_URL, fetchCloudManifest, normalizeManifest } from "../src/cloud-manifest.js";

const activeManifest = {
  fleet: { mode: "active", maintenanceMessage: "Owner maintenance." },
  platforms: [{ name: "GitHub Pages", status: "ready", notes: "Static host." }],
  servicePrototypes: { walletNodeStatus: "prototype-not-connected" },
};

test("normalizes canonical platform and prototype status without inventing values", () => {
  assert.deepEqual(normalizeManifest(activeManifest), {
    mode: "active",
    maintenanceMessage: "Owner maintenance.",
    platforms: [{ name: "GitHub Pages", status: "ready", notes: "Static host." }],
    services: [["walletNodeStatus", "prototype-not-connected"]],
  });
});

test("preserves an owner pause message and rejects unknown modes", () => {
  assert.equal(normalizeManifest({
    ...activeManifest,
    fleet: { mode: "paused", maintenanceMessage: "Owner pause." },
  }).maintenanceMessage, "Owner pause.");
  assert.throws(() => normalizeManifest({
    ...activeManifest,
    fleet: { mode: "degraded", maintenanceMessage: "" },
  }), /fleet.mode/);
});

test("rejects incomplete platform and prototype status records", () => {
  assert.throws(() => normalizeManifest({ ...activeManifest, platforms: [{ name: "Pages" }] }), /platforms/);
  assert.throws(() => normalizeManifest({ ...activeManifest, servicePrototypes: { wallet: false } }), /values/);
});

test("fetches only the canonical manifest without credentials or cached data", async () => {
  let request;
  const manifest = await fetchCloudManifest(async (url, options) => {
    request = { url, options };
    return Response.json(activeManifest);
  });

  assert.equal(request.url, CLOUD_MANIFEST_URL);
  assert.equal(request.options.cache, "no-store");
  assert.equal(request.options.credentials, "omit");
  assert.equal(manifest.mode, "active");
});

test("fails explicitly when the source-of-truth endpoint is unavailable", async () => {
  await assert.rejects(
    fetchCloudManifest(async () => new Response("unavailable", { status: 503 })),
    /HTTP 503/,
  );
});

import assert from "node:assert/strict";
import test from "node:test";
import worker from "./index.js";

const activeManifest = {
  fleet: {
    mode: "active",
    maintenanceMessage: "Owner maintenance.",
  },
  platforms: [{ name: "GitHub Pages", status: "ready" }],
  servicePrototypes: {
    deviceStatus: "not-configured",
    radioTvHealth: "not-configured",
    walletNodeStatus: "prototype-not-connected",
  },
};

function createRequest(path, method = "GET") {
  return new Request(`https://edge.example${path}`, { method });
}

test("health distinguishes Worker availability from static-origin availability", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    if (String(input).includes("CLOUD-MANIFEST.json")) {
      return Response.json({
        ...activeManifest,
        platforms: [{ name: "Radio / TV / Probes", status: "registered" }],
      });
    }
    return new Response(null, { status: 503 });
  };
  try {
    const response = await worker.fetch(createRequest("/api/health"), {
      STATIC_ORIGIN: "https://pages.example",
      MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
    });
    const body = await response.json();

    assert.equal(body.worker, "alive");
    assert.equal(body.hubOrigin, "unavailable");
    assert.equal(body.console, "unavailable");
    assert.equal(body.probes, "registered");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("status exposes prototype placeholders from the canonical manifest", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json(activeManifest);
  try {
    const response = await worker.fetch(createRequest("/api/status"), {
      MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
    });
    const body = await response.json();

    assert.equal(body.services.walletNodeStatus, "prototype-not-connected");
    assert.equal(body.services.deviceStatus, "not-configured");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("paused fleet mode blocks static content before contacting the origin", async () => {
  const originalFetch = globalThis.fetch;
  let originRequested = false;
  globalThis.fetch = async (input) => {
    if (String(input).includes("CLOUD-MANIFEST.json")) {
      return Response.json({ ...activeManifest, fleet: { ...activeManifest.fleet, mode: "paused" } });
    }
    originRequested = true;
    return new Response("should not be served");
  };
  try {
    const response = await worker.fetch(createRequest("/inte-universe-hub.html"), {
      MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
      STATIC_ORIGIN: "https://pages.example",
    });

    test("paused maintenance text is escaped before being returned as HTML", async () => {
      const originalFetch = globalThis.fetch;
      globalThis.fetch = async () => Response.json({
        ...activeManifest,
        fleet: {
          mode: "paused",
          maintenanceMessage: "<script>alert(1)</script>",
        },
      });
      try {
        const response = await worker.fetch(createRequest("/"), {
          MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
          STATIC_ORIGIN: "https://pages.example",
        });
        const body = await response.text();

        assert.equal(response.status, 503);
        assert.match(body, /&lt;script&gt;/);
        assert.doesNotMatch(body, /<script>alert/);
      } finally {
        globalThis.fetch = originalFetch;
      }
    });

    assert.equal(response.status, 503);
    assert.equal(originRequested, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("status API fails closed when the source-of-truth manifest is unavailable", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response("unavailable", { status: 502 });
  try {
    const response = await worker.fetch(createRequest("/api/status"), {
      MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
    });

    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, "control-plane-unavailable");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("non-read methods are rejected", async () => {
  const response = await worker.fetch(createRequest("/api/status", "POST"), {});
  assert.equal(response.status, 405);
});

test("HEAD status checks do not return a response body", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => Response.json(activeManifest);
  try {
    const response = await worker.fetch(createRequest("/api/status", "HEAD"), {
      MANIFEST_URL: "https://record.example/CLOUD-MANIFEST.json",
    });

    assert.equal(response.status, 200);
    assert.equal(await response.text(), "");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

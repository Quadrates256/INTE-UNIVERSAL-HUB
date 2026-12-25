const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function jsonResponse(body, status = 200, head = false) {
  return new Response(head ? null : JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

async function loadManifest(url) {
  const response = await fetch(url, {
    headers: { "cache-control": "no-cache" },
  });
  if (!response.ok) {
    throw new Error(`Control-plane manifest returned HTTP ${response.status}`);
  }
  return response.json();
}

async function health(request, env) {
  let hubOrigin = "unavailable";
  try {
    const response = await fetch(new URL("/", env.STATIC_ORIGIN), { method: "HEAD" });
    hubOrigin = response.ok ? "alive" : "unavailable";
  } catch {
    hubOrigin = "unavailable";
  }
  let probes = "control-plane-unavailable";
  try {
    const manifest = await loadManifest(env.MANIFEST_URL);
    const registryEntry = manifest.platforms.find((platform) => platform.name === "Radio / TV / Probes");
    probes = registryEntry?.status || "not-registered";
  } catch {
    probes = "control-plane-unavailable";
  }
  return jsonResponse({
    worker: "alive",
    hubOrigin,
    console: hubOrigin === "alive" ? "static-client-available" : "unavailable",
    probes,
  }, 200, request.method === "HEAD");
}

async function proxyStatic(request, env) {
  const incoming = new URL(request.url);
  const origin = new URL(env.STATIC_ORIGIN);
  const target = new URL(origin);
  target.pathname = `${origin.pathname.replace(/\/$/, "")}${incoming.pathname}`;
  target.search = incoming.search;

  const headers = new Headers();
  for (const name of ["accept", "accept-language", "if-modified-since", "if-none-match", "range"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    redirect: "manual",
  });
  if (upstream.status >= 300 && upstream.status < 400) {
    return new Response("Unexpected redirect from the configured static origin.", { status: 502 });
  }

  const responseHeaders = new Headers(upstream.headers);
  if (upstream.ok && request.method === "GET" && upstream.status !== 206) {
    responseHeaders.set("cache-control", "public, max-age=300, stale-while-revalidate=60");
  }
  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed.", {
        status: 405,
        headers: { allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" },
      });
    }

    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return health(request, env);
    }

    let manifest;
    try {
      manifest = await loadManifest(env.MANIFEST_URL);
    } catch (error) {
      return jsonResponse(
        { error: "control-plane-unavailable", detail: error.message },
        503,
        request.method === "HEAD",
      );
    }

    if (url.pathname === "/api/status") {
      return jsonResponse({
        controlPlane: "INTE-UNIVERSAL-CLOUD-OF-RECORD",
        fleetMode: manifest.fleet.mode,
        platforms: manifest.platforms,
        services: manifest.servicePrototypes,
      }, 200, request.method === "HEAD");
    }

    if (manifest.fleet.mode !== "active") {
      const maintenanceMessage = escapeHtml(manifest.fleet.maintenanceMessage || "The service is temporarily paused.");
      return new Response(
        request.method === "HEAD"
          ? null
          : `<!doctype html><html lang="en"><meta charset="utf-8"><title>Service paused</title><main><h1>Service paused</h1><p>${maintenanceMessage}</p></main></html>`,
        {
          status: 503,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "retry-after": "300",
          },
        },
      );
    }

    try {
      return await proxyStatic(request, env);
    } catch (error) {
      return new Response(request.method === "HEAD" ? null : `Configured static origin unavailable: ${error.message}`, {
        status: 502,
        headers: { "cache-control": "no-store", "content-type": "text/plain; charset=utf-8" },
      });
    }
  },
};

export const CLOUD_MANIFEST_URL =
  "https://raw.githubusercontent.com/Quadrates256/INTE-UNIVERSAL-CLOUD-OF-RECORD/main/CLOUD-MANIFEST.json";

export function normalizeManifest(manifest) {
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new TypeError("Cloud manifest must be a JSON object.");
  }

  const { fleet, platforms, servicePrototypes } = manifest;
  if (!fleet || !["active", "paused"].includes(fleet.mode)) {
    throw new TypeError("Cloud manifest fleet.mode must be active or paused.");
  }
  if (typeof fleet.maintenanceMessage !== "string") {
    throw new TypeError("Cloud manifest fleet.maintenanceMessage must be a string.");
  }
  if (!Array.isArray(platforms) || !platforms.every((item) =>
    item && typeof item.name === "string" && typeof item.status === "string"
  )) {
    throw new TypeError("Cloud manifest platforms must contain named status entries.");
  }
  if (!servicePrototypes || typeof servicePrototypes !== "object" || Array.isArray(servicePrototypes)) {
    throw new TypeError("Cloud manifest servicePrototypes must be an object.");
  }
  if (!Object.values(servicePrototypes).every((status) => typeof status === "string")) {
    throw new TypeError("Cloud manifest servicePrototypes values must be strings.");
  }

  return {
    mode: fleet.mode,
    maintenanceMessage: fleet.maintenanceMessage,
    platforms: platforms.map(({ name, status, notes }) => ({
      name,
      status,
      notes: typeof notes === "string" ? notes : "",
    })),
    services: Object.entries(servicePrototypes),
  };
}

export async function fetchCloudManifest(fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") {
    throw new TypeError("Fetch is unavailable in this browser.");
  }

  const response = await fetchImpl(CLOUD_MANIFEST_URL, {
    cache: "no-store",
    credentials: "omit",
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Cloud manifest request failed with HTTP ${response.status}.`);
  }

  return normalizeManifest(await response.json());
}

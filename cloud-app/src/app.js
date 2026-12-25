import { fetchCloudManifest } from "./cloud-manifest.js";

const $ = (selector) => document.querySelector(selector);
const connectionState = $("#connection-state");
const fleetBanner = $("#fleet-banner");
const platformList = $("#platform-list");
const serviceList = $("#service-list");

function textElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function renderCards(container, entries, titleFor, valueFor, detailFor) {
  container.replaceChildren();
  if (!entries.length) {
    container.append(textElement("p", "empty-state", "No entries are registered in the canonical manifest."));
    return;
  }

  for (const entry of entries) {
    const card = document.createElement("article");
    card.className = container === platformList ? "status-card" : "service-card";
    card.append(textElement("h4", "", titleFor(entry)));
    card.append(textElement("span", "status-value", valueFor(entry)));
    const detail = detailFor(entry);
    if (detail) card.append(textElement("p", "", detail));
    container.append(card);
  }
}

function renderManifest(manifest) {
  const isPaused = manifest.mode === "paused";
  fleetBanner.dataset.mode = manifest.mode;
  $("#fleet-mode").textContent = isPaused ? "Fleet paused by control plane" : "Fleet active";
  $("#fleet-message").textContent = isPaused
    ? manifest.maintenanceMessage
    : "The Cloud of Record is authoritative. Static app content remains available if services are offline.";
  renderCards(
    platformList,
    manifest.platforms,
    (item) => item.name,
    (item) => item.status,
    (item) => item.notes,
  );
  renderCards(
    serviceList,
    manifest.services,
    ([name]) => name,
    ([, status]) => status,
    () => "",
  );
  $(".tabs").hidden = isPaused;
  $("#refresh-button").hidden = isPaused;
  $("#share-button").hidden = isPaused;
  if (isPaused) {
    for (const tab of document.querySelectorAll("[data-view]")) {
      const selected = tab.dataset.view === "status";
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of document.querySelectorAll("[data-panel]")) {
      panel.hidden = panel.dataset.panel !== "status";
    }
  }
  connectionState.textContent = "Control plane connected";
  $("#last-updated").textContent = `Updated ${new Date().toLocaleString()}`;
}

function renderUnavailable(error) {
  console.error("Unable to read the canonical cloud manifest.", error);
  fleetBanner.dataset.mode = "unavailable";
  $("#fleet-mode").textContent = "Control plane unavailable";
  $("#fleet-message").textContent = "Live status is unavailable. No cached or local status is being presented as current.";
  platformList.replaceChildren(textElement("p", "empty-state", "Registered platform status could not be loaded."));
  serviceList.replaceChildren(textElement("p", "empty-state", "Service readiness could not be loaded."));
  connectionState.textContent = "Status unavailable";
  $("#last-updated").textContent = "No live manifest";
}

async function refreshStatus() {
  $("#refresh-button").disabled = true;
  try {
    renderManifest(await fetchCloudManifest());
  } catch (error) {
    renderUnavailable(error);
  } finally {
    $("#refresh-button").disabled = false;
  }
}

for (const tab of document.querySelectorAll("[data-view]")) {
  tab.addEventListener("click", () => {
    for (const otherTab of document.querySelectorAll("[data-view]")) {
      const selected = otherTab === tab;
      otherTab.setAttribute("aria-selected", String(selected));
      otherTab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of document.querySelectorAll("[data-panel]")) {
      panel.hidden = panel.dataset.panel !== tab.dataset.view;
    }
  });
  tab.addEventListener("keydown", (event) => {
    const tabs = [...document.querySelectorAll("[data-view]")];
    const currentIndex = tabs.indexOf(tab);
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });
}

$("#refresh-button").addEventListener("click", refreshStatus);
$("#share-button").addEventListener("click", async () => {
  const shareData = { title: document.title, url: window.location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareData.url);
      $("#share-button").textContent = "Link copied";
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      console.error("Unable to share the beta link.", error);
      $("#share-button").textContent = "Share unavailable";
    }
  }
});

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
  $("#install-button").hidden = false;
});
$("#install-button").addEventListener("click", async () => {
  if (!installPrompt) return;
  await installPrompt.prompt();
  installPrompt = undefined;
  $("#install-button").hidden = true;
});

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((error) => {
    console.error("Unable to register the app-shell service worker.", error);
  });
}

refreshStatus();

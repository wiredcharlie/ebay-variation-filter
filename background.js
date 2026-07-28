const STORAGE_KEY = "hideVariations";

const ICONS = {
  on: {
    16: "icons/icon-on-16.png",
    32: "icons/icon-on-32.png",
    48: "icons/icon-on-48.png",
    128: "icons/icon-on-128.png"
  },
  off: {
    16: "icons/icon-off-16.png",
    32: "icons/icon-off-32.png",
    48: "icons/icon-off-48.png",
    128: "icons/icon-off-128.png"
  }
};

function updateIcon(enabled) {
  chrome.action.setIcon({ path: enabled ? ICONS.on : ICONS.off });
  chrome.action.setTitle({
    title: enabled
      ? "eBay Variation Filter: ON (click to disable)"
      : "eBay Variation Filter: OFF (click to enable)"
  });
}

function syncIconFromStorage() {
  chrome.storage.sync.get({ [STORAGE_KEY]: true }, (data) => {
    updateIcon(data[STORAGE_KEY]);
  });
}

chrome.action.onClicked.addListener(() => {
  chrome.storage.sync.get({ [STORAGE_KEY]: true }, (data) => {
    chrome.storage.sync.set({ [STORAGE_KEY]: !data[STORAGE_KEY] });
  });
});

chrome.runtime.onInstalled.addListener(syncIconFromStorage);
chrome.runtime.onStartup.addListener(syncIconFromStorage);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes[STORAGE_KEY]) {
    updateIcon(changes[STORAGE_KEY].newValue);
  }
});

// Set correctly as soon as the service worker itself spins up too
// (covers the case where onInstalled doesn't fire, e.g. after reload).
syncIconFromStorage();

// eBay Variation Listing Filter
// Detects listings that show a PRICE RANGE (e.g. "$3.99 to $89.99") rather
// than a single price. A price range only appears when a listing has
// multiple variations (dropdown options) — which is exactly the mechanism
// used to plant a cheap "dummy" variant so the listing sorts to the top of
// "List by Price: lowest first".

const STORAGE_KEY = "hideVariations";
const HIDDEN_CLASS = "evf-hidden-listing";
const CHECKED_ATTR = "data-evf-checked";

// Matches things like "$3.99 to $89.99", "£4.00 to £120.00", "3.99 to 89.99 EUR"
const RANGE_REGEX = /(?:[$£€]\s?[\d,]+\.?\d*|\d[\d,]*\.?\d*\s?(?:USD|GBP|EUR))\s*(?:to|-|–)\s*(?:[$£€]\s?[\d,]+\.?\d*|\d[\d,]*\.?\d*\s?(?:USD|GBP|EUR))/i;

// Candidate selectors for a single search-result "card". "div.su-card-container"
// is eBay's current (2026) results layout, confirmed from live markup.
// Older selectors are kept as a fallback in case eBay A/B tests a different layout.
const ITEM_SELECTORS = [
  "div.su-card-container",
  "li.s-item",
  "div.s-card",
  "li[data-listing-id]",
  "div[data-listing-id]"
];

// On the current layout, a listing's price is rendered as one OR THREE
// separate elements sharing this class: a single span ("£12.99") for a
// normal listing, or three spans ("£0.99", " to ", "£3.85") for a listing
// with variations. Counting them is a more reliable signal than parsing
// currency text, and doesn't depend on locale/symbol.
const PRICE_SELECTOR = ".s-card__price";

let hidingEnabled = true;
let hiddenCount = 0;

function isVariationListing(card) {
  const priceEls = card.querySelectorAll(PRICE_SELECTOR);
  if (priceEls.length > 1) return true;
  if (priceEls.length === 1 && RANGE_REGEX.test(priceEls[0].textContent)) return true;
  // Fallback: scan the whole card's visible text in case the price range
  // lives in a differently-named element after a layout change.
  if (priceEls.length === 0) return RANGE_REGEX.test(card.textContent);
  return false;
}

function findItemCards() {
  for (const sel of ITEM_SELECTORS) {
    const found = document.querySelectorAll(sel);
    if (found.length) return Array.from(found);
  }
  return [];
}

function applyToCard(card) {
  const isVariation = isVariationListing(card);
  card.setAttribute(CHECKED_ATTR, "1");

  if (isVariation && hidingEnabled) {
    if (!card.classList.contains(HIDDEN_CLASS)) {
      card.classList.add(HIDDEN_CLASS);
      hiddenCount++;
    }
  } else {
    if (card.classList.contains(HIDDEN_CLASS)) {
      card.classList.remove(HIDDEN_CLASS);
      hiddenCount = Math.max(0, hiddenCount - 1);
    }
  }
}

function scan({ force = false } = {}) {
  const cards = findItemCards();
  for (const card of cards) {
    if (force || !card.hasAttribute(CHECKED_ATTR)) {
      applyToCard(card);
    }
  }
  reportCount();
}

function rescanAll() {
  hiddenCount = 0;
  const cards = findItemCards();
  for (const card of cards) applyToCard(card);
  reportCount();
}

function reportCount() {
  chrome.storage.local.set({ evfHiddenCount: hiddenCount });
}

function init() {
  chrome.storage.sync.get({ [STORAGE_KEY]: true }, (data) => {
    hidingEnabled = data[STORAGE_KEY];
    scan({ force: true });
  });

  // eBay search pages lazy-load more results as you scroll / paginate via JS.
  const observer = new MutationObserver(() => scan());
  observer.observe(document.body, { childList: true, subtree: true });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[STORAGE_KEY]) {
      hidingEnabled = changes[STORAGE_KEY].newValue;
      rescanAll();
    }
  });
}

init();

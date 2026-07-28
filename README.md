ebay-variation-filter

This extension was written by Claude

A small Chrome extension that hides eBay search-result listings which show a price range (e.g. "£0.99 to £5.60") instead of a single price.

A price range only appears when a listing has multiple variations
(a dropdown). Some sellers use dropdowns to plant a cheap
"dummy" variant so that the listing sorts to the top (by price).

How it works

- A content script scans each result card on eBay search pages.
- If the price field matches a range pattern (`X to Y`), the card is
  flagged as a variation listing and hidden with CSS.
- A `MutationObserver` re-checks new cards as you scroll or eBay
  lazy-loads more results.
- The popup has a single toggle to turn hiding on/off, and shows how many
  listings were hidden on the current page.

Install (unpacked, for local use)

1. Unzip this folder somewhere permanent (don't delete it after installing).
2. Open `chrome://extensions` in Chrome.
3. Turn on Developer mode (top right).
4. Click Load unpacked and select this folder.
5. Go to any eBay search results page (e.g. search something and sort by
   "Price + Shipping: lowest first"). Variation listings should disappear;
   click the extension icon (pin it first for easy access) to toggle
   filtering on or off.

Using it

- Pin the extension to your toolbar for easy access.
- Click the icon to toggle filtering on/off — no popup, it just flips instantly.
  - Red = filtering ON (variation listings hidden)
  - Grey = filtering OFF (all listings shown)
- Hovering over the icon shows the current state in the tooltip.



Notes / limitations

- eBay periodically changes its page markup. The script tries several
  known selectors plus a text-pattern fallback, but if eBay ships a new
  layout and it stops working, the fix is usually just updating the
  selector lists in `content.js`.
- This only hides listings *in your own browser view* — it doesn't report
  sellers or affect eBay's actual ranking for anyone else.
- Works on ebay.com, .co.uk, .de, .ca, and .com.au search pages; add more
  domains in `manifest.json` → `content_scripts.matches` if you need
  others.


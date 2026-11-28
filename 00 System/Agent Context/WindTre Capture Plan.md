# WindTre iPhone Duo pre-checkout breakdown: capture plan

Written 2026-11-23 (Opus plan, reviewed by Fable). Executor: a Sonnet subagent using the chrome-devtools MCP tools. Read-only observation of public pages.

## Goal
For https://www.windtre.it/offerte/apple-iphone-duo, per device variant:
1. monthly device instalment (plus anticipo, number of instalments, final instalment),
2. monthly fee of the tied mobile offer (canone),
3. discount on that mobile offer (amount and months). It differs by model and changes the total monthly payment.

The device is out of stock, so the UI hides this breakdown. Question: is it in what the browser already receives (XHR/fetch JSON, JSON embedded in the HTML, JS state)?
Control: https://www.windtre.it/offerte/apple-iphone-17 (in stock, UI shows the breakdown).

## Known facts (recon 2026-11-23)
- Site looks like Adobe AEM. robots.txt disallows only `/content/` (`/content/dam/` allowed). `/offerte/*` is not disallowed.
- A plain HTTP fetcher was redirected to validate.perfdrive.com (Radware Bot Manager) on product pages. Real Chrome is untested.
- Endpoints and payload fields are unknown. Do not assume names.
- chrome-devtools MCP installed at user scope: `npx chrome-devtools-mcp@latest`. Usage statistics are on by default.

## 0. Setup
0.1 Confirm real tool names: new_page, navigate_page, list_network_requests, get_network_request, evaluate_script, take_snapshot, take_screenshot, click, wait_for, list_console_messages. Chrome must be visible. If headless, report and stop.
0.2 Never use: fill, fill_form, type_text, upload_file, emulate (any parameter), mock_network, navigate_page initScript, includePreservedRequests=true.
0.3 The decision rule below is fixed before any page is opened.

## 1. Challenge check (after every navigation)
Challenge if: host contains perfdrive or radware; title/text contains captcha, Radware, robot-verification wording, Access denied; document request is a 3xx to validate.perfdrive.com or a 403; an XHR returns text/html where JSON was expected.
Then: take_screenshot, STOP, ask the human to solve it in the visible window. After they confirm, reload once. Still blocked: STATUS=BLOCKED, return what you have. Never retry further.

## 2. Control page (page 1 of 2)
2.1 new_page iphone-17, challenge check, wait_for price text, take_snapshot. Cookie banner: only reject/close, only if it blocks selectors.
2.2 Record UI values for default variant V1: colour, storage, plan name, rata, number of instalments, anticipo, rata finale, list price, canone, sconto (amount, months), total monthly, TAN/TAEG. Expand accordions. Confirm digits on one screenshot (euros and cents can be split).
2.3 **Customer type (added in review):** record which customer type and payment method the shown figures apply to (e.g. new number, port-in from another operator, existing customer; financing vs card). If the page has a selector for this, record the figures for each option. Every figure in the output carries its customer type.
2.4 Click ONE other storage or colour (V2). Record which numbers changed.
2.5 Search tokens: each UI number as "29,99", "29.99", "2999". Do not search short generic numbers alone.

## 3. Find the control numbers in payloads
3.1 list_network_requests, resourceTypes xhr and fetch. Skip analytics, ads, consent, asset hosts. Prefer windtre.it hosts and URLs with product, offer/offerta, device, catalog, price/prezz, sku, model.json, graphql, .json.
3.2 Open at most 10 candidates. Save large bodies to a scratch folder and grep there. For each hit record URL, method, status, content-type, JSON path, parent id/sku/name/stock keys.
3.3 If nothing: ONE evaluate_script returning at most 40 snippets (80 chars each side) from: application/json and ld+json scripts, inline scripts, data-* attributes, hidden accordion/legal text, window.dataLayer, adobeDataLayer, digitalData, __NEXT_DATA__, __NUXT__, __INITIAL_STATE__, other non-standard window keys. Then check document/script/other requests for JSON.
3.4 Map each UI label to one path. Valid only if (a) unique, or V1 to V2 settles it, and (b) the UI total can be rebuilt from the mapped fields. Note which request carries the variant list and IDs.
3.5 Anything the page loads under /content/: observe, flag, never call it yourself.

Keywords: rata, rate, rateizz, anticipo, maxirata, canone, sconto, scontat, prezzo, listino, importo, offerta, tariffa, promo, finanziamento, TAN, TAEG, mensil, totale, disponibil, esaurit, installment, monthly, upfront, downPayment, final, balloon, discount, price, amount, fee, recurring, plan, sku, stock, availability, "iPhone Duo", "iphone-duo", "iPhone 17".

## 4. Target page (page 2 of 2)
4.1 new_page iphone-duo, challenge check, take_snapshot. Record out-of-stock wording, variants and enabled/disabled state, plan label, any "a partire da" figure. NEVER click Avvisami/notify-me, Acquista, Carrello, Verifica copertura, or any form.
4.2 Repeat step 3, starting with the endpoint and paths from 3.4. Check list_console_messages once for failed price-API loads. Record, do not retry.
4.3 Branches:
- A. Challenge: step 1.
- B. Same endpoint returns Duo-keyed records: read each variant with the control mapping.
- C. Data in HTML, inline script, data attributes or JS state: read it, record selector or global path.
- D. Data loads only after an interaction disabled for out-of-stock. Do not remove disabled attributes, no synthetic clicks. Replay allowed only if the matching control request is all of: plain GET, same-origin, no Authorization/bearer header, no CSRF/nonce/signature/timestamp parameter, not a cart/checkout/lead call, and (if under /content/) loaded by the page itself. Replay via evaluate_script fetch() from the Duo page, with a variant ID seen on the Duo page, no added headers, at most 3 replays total. Otherwise report D-unreplayable.
- E. Nothing found: NOT OBTAINABLE, list every source searched.

## Decision rule (fixed before any data is seen)
CONFIRMED per Duo variant: rata, canone and sconto all pass four tests:
1. the path's meaning was validated on iPhone 17 (3.4);
2. the record is keyed to the Duo (ID/SKU/name from the Duo page's own variant list, not cross-sell);
3. no placeholder (0, null, "", -1, 999.99, 9999, 99999, or a default plan repeated across every variant);
4. arithmetic holds as on the control (total = rata + canone - sconto; rata x n + anticipo + finale fits list price). Any figure the Duo page shows must match the payload.

PARTIAL: at least one field passes all four, or all three present but only test 1 fails. Say which test failed.
NOT OBTAINABLE: no field passes, or only a "from" price / ld+json / analytics price.
Values identical to iPhone 17 are suspect; accept only if test 2 is unambiguous.

Review caveat: a figure read from the payload of an out-of-stock product is what the site currently holds, not a price WindTre is offering. Report it as "payload value on <date>", never as "the price".

## Output (max 30 lines, key:value fragments only)
Header: STATUS=<CONFIRMED|PARTIAL|NOT OBTAINABLE|BLOCKED>; branch=<A-E>; pages=2; replays=n/3; /content/ seen=<urls|none>; timestamp.
Control (iPhone 17, V1): | field | UI value | payload value | source URL (method) | JSON path | match y/n |
Each Duo variant: | field | value | customer type | source URL (method) | JSON path | verified-against-UI | note |
Fields: variant ID, availability, list price, anticipo, rata mensile, number of instalments, rata finale, plan name, canone, sconto (amount, months), total monthly.
Then at most 3 lines: failed tests, placeholders seen, open questions.

## Top ways to get a wrong answer
1. Wrong field meaning (list price vs rata vs canone vs sconto; discounted fee read as the discount; "a partire da" read as a variant price). Check: uniqueness, V1 to V2 co-variation, total arithmetic.
2. Wrong record (cross-sell carousel, default plan, expired promo, another device). Check: Duo ID on the record; compare with iPhone 17 values; look for validFrom/validTo/default flags.
3. Wrong source state (leftover control-page requests, challenge HTML in place of JSON, generic fallback on replay). Check: fresh page per product, status 200 with JSON content-type, replay echoes the requested ID.
4. Wrong customer type (added in review): figures for a port-in customer reported as if they apply to everyone. Check: 2.3.

## Binding constraints
1. No login, typing, forms, notify-me, cart, checkout or payment. Clicks only on variant/plan/customer-type selectors, accordions, cookie banner close.
2. No evasion: no UA/header changes, emulation, mocks, init scripts. Challenge means ask the human, retry once, then BLOCKED.
3. Budget: these 2 product pages only; at most 3 replays of one observed plain GET with page-sourced IDs; no sitemap loops; no /content/ calls the page did not make.
4. Never paste raw payloads. Large bodies go to a scratch file. Report fragments only.
5. The decision rule cannot be relaxed afterwards. Anything that fails is reported as unknown, never inferred.

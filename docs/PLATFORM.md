# Scrapwhip 2.0 — local distribution & platform limits

This version is a private game update, not a portal submission. **No live SDK, ads, account integration, publication or approval is implied.** The offline HTML and the universal HTML5 ZIP are the primary deliverables. Everything is bundled locally including the title image, fonts (with the SIL Open Font license) and code-generated audio effects. They require no backend, account, network or installation. Browser-local save data may be unavailable in private mode; gameplay must remain possible.

## Reproduce

Node.js ≥20 and Python 3; no mandatory dependencies. From the extracted source directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm run verify:build
npm test
npm run package:all
```

`dist/index.html` is standalone; the local delivery contains `Scrapwhip.html`, `Scrapwhip-Web.zip`, `Scrapwhip-Source.zip` and optional platform-specific archives. Each game ZIP has exactly one `index.html` at its root, relative/self-contained content. The build manifest stores original bytes, gzip estimate and SHA-256. Each created archive is reopened, CRC-tested, unpacked in a new directory and compared byte-for-byte to the originals. The workflow has no deploy step. Optional browser tooling uses Playwright; configure `SCRAP_CHROMIUM` with an existing Chromium executable, or install Playwright separately for QA. It isn't a production dependency.

For a **private** mobile test, extract only the Web ZIP on your own computer, connect the phone and computer to your trusted home Wi-Fi and run `python3 -m http.server 8000 --bind 0.0.0.0` in the extracted folder. Open the computer's LAN IP and port 8000 in mobile Safari or Android Chrome. Do not configure internet port forwarding/tunnels. Stop with Ctrl+C. iOS file previews aren't guaranteed to run JavaScript; local HTTP is more reliable. This does not claim a physical iPhone test.

## Optional platform variants

- `Scrapwhip-Poki-UNVERIFIED.zip`: only this edition can request the public Poki SDK v2 URL. It has a bounded SDK script/init wait so missing/adblocked startup remains playable. When initialized, it deduplicates load/start/stop and blocks input/audio while an SDK promise is pending. No time-based unlock during an actual ad; no reward unless SDK returns explicit true. Integration tests use local mocks, never actual ads or portal uploads.
- `Scrapwhip-CrazyGames-Basic.zip`: separate no-ads build without CrazyGames SDK. **Not a Full Launch implementation** (monetization, Data SDK, device settings, account/cloud synchronisation, preview and external QA would require work). No competing vendor loader.
- Universal `Scrapwhip-Web.zip`, offline HTML: no portal SDK requests, no ads, no custom analytics/reporting. Intended for user's private play and ordinary HTML5 hosting; one working ZIP isn't approval for every portal.

The original optional Poki/CrazyGames variants are preserved only as test candidates. Recheck all current official requirements, setting/asset/disclosure fields, accessibility, human playtest, real phone performance, contract and IP rights, thumbnail/video requirements and real SDK lifecycle before any commercial submission. Official reference links: https://developers.poki.com/guide/requirements-quality ; https://developers.poki.com/guide/sdk-html5 ; https://docs.crazygames.com/requirements/intro/ ; https://docs.crazygames.com/requirements/gameplay/. These are future verification routes, not evidence that the game meets every requirement. The user's current task does not authorize submission.

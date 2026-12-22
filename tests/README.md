# Browser checks

Run in a Python 3.10+ environment from the repository root.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 build.py
python3 tests/check.py
python3 tests/landing.py
```

Set CHROMIUM to an existing compatible browser executable if desired. Each run starts with a fresh browser context. It covers all active routes, social connection, approval guards, decline and resubmission, profile links, a notification preview, sound preference, settlement, cash-out, direct fees, refund, assistant connection, persistence and reset.

For motion review, open index.html with reduced motion disabled. Check splash dismissal, the notification chime, balance counter, confetti and touch navigation.

The landing suite tests phone and desktop entry points, role handoff, approval, test sales, purchase tracking, campaign drafts, the notification preview and browser navigation. Set SITE_URL to exercise a local HTTP server instead of the standalone file.

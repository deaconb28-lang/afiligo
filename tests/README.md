# Browser checks

Run from the project root with Python 3.10+ and a fresh virtual environment.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 build.py
python3 tests/check.py
python3 tests/extra.py
python3 tests/flow.py
```

Set CHROMIUM to a compatible browser executable to use a local installation instead. Each test starts with empty storage. The tests open the generated index.html offline and use reduced motion to limit timing dependencies.

- check.py visits every screen and exercises social verification, link creation, campaign launch, a test sale, pause and resume, cash-out and assistant approval.
- extra.py checks the direct recruitment calculation, refunds, recurring commissions, a blocked referral and persistence.
- flow.py checks submission, a revision with the reservation intact, approval, settlement, and a nine-second video download.

Before shipping design changes, also test with motion enabled and at phone widths. Check the header and bottom bar, keyboard focus, touch gestures, long rewards and the motion of the balance counter.

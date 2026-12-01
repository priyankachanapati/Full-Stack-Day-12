# Evidence index
| File | Shows |
|---|---|
| 00-baseline-tests.txt | 48 + 43 tests before any change |
| 01-security-mutation-check.txt | 12 deliberate security mistakes; all caught after one test was fixed |
| 02, 03, 05 .txt; 27-security-demonstrations.png | AI sample, injection example, decoded sample token (saved output displayed) |
| 04-scanner-positive-control.txt | scanners on insecure samples |
| 06-live-browser-run.txt; 20–23 .png | live run with the real API: rejected login, employee list, 403, agent list |
| 24-authorization-tests | passing matrix (44 tests, case names cleaned for reading), live |
| 25-all-tests | all tests, coverage, lint, build, live (some lines filtered) |
| 26-scans-before-after.png | summary of the saved scan reports in scans/ |
| 28-authorization-tests-fail-without-check | 10 tests fail when the ownership check is removed in a throwaway copy, live |
| scans/before, after-auth, final | complete reports |

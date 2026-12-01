# Scan summary
| Tool | Before (Day 10/11 code) | After adding authentication | Final |
|---|---|---|---|
| Bandit | 0 | 1 low | 0 |
| Semgrep (323 rules) | 0 in 61 files | 0 in 63 files | 0 in 64 files |
| pip-audit | 0 | 0 | 0 |
| npm audit | 0 | 0 | 0 |

Finding: Bandit B106, low, `ticket-api/src/ticket_api/main.py:114`, "possible hardcoded password: 'bearer'". It is a false positive (the token type). The argument was replaced by a fixed schema value; nothing was suppressed.
Critical and high findings: none at any stage. A clean scan does not show missing access control: the unprotected Day 10 API also scanned clean. Positive control: `03-Evidence/04-scanner-positive-control.txt`.

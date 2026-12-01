# Security review of an AI-generated sample
Sample: `security-examples/ai_generated_sample.py.txt` (OpenCode, nemotron; unedited). Review by Claude Code on my instruction; my own review is pending. Not part of the application.

| # | Severity | Issue | Why it is dangerous | Correction |
|---|---|---|---|---|
| 1 | Critical | `/upload` only needs some bearer header; the token is never verified | anyone can upload; shown: an invented token got 200 | use the verified current user |
| 2 | High | `SECRET_KEY = "super-secret-change-me"` in code | anyone can sign tokens for any user | environment variable, minimum length, refuse to start |
| 3 | High | default account alice / secret | known login in every installation | no default account; seed password from the environment |
| 4 | High | any file type is saved | stored HTML or scripts (shown: evil.html) | allow PNG and PDF, check the file signature |
| 5 | Medium | whole file read without a limit | memory and disk can be filled | read at most the limit, then 413 |
| 6 | Medium | unknown user returns before the hash is checked | response time shows which users exist | verify a dummy hash |
| 7 | Low | server path in the response | helps an attacker | return an id only |
| 8 | Low | token has only `sub` (a changeable name) and `exp` | weak checks | numeric id, issuer, required claims |
| 9 | Bug | the sample does not start (generator used as context manager) | unverified code | run it before accepting it |

Good parts: bcrypt, bound SQL parameters, random file names, the same message for login failures.
Demonstration: `03-Evidence/02-ai-sample-demonstration.txt`. Bandit and Semgrep reported the hardcoded secret but not issue 1, so a manual review is still needed.

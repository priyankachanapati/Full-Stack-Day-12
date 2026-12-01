# Concepts and OWASP Top 10 (2025)

**Authentication vs authorization.** Authentication proves who is calling (password, then token). Authorization decides what that user may do (own tickets or all tickets). A failure of the first is 401, of the second 403.

**Session cookie vs JWT.** A session cookie holds an id and the server keeps the session, so it can be ended at once; it needs CSRF protection. A JWT carries signed claims and the server stores nothing; it is valid until it expires, so it should be short-lived. Its payload can be read by anyone who has it. This app uses a 30-minute JWT kept in memory.

**OAuth 2.0 Authorization Code Flow with PKCE.** 1) The client creates a random verifier and sends its SHA-256 challenge with the user to the authorization server. 2) The user signs in there. 3) The client receives a one-time code. 4) It exchanges the code together with the verifier for a token. A stolen code is useless without the verifier. This app does not use this flow; `/token` is a first-party password login.

**Claims in the token.** `sub` user id, `iss` issuer, `iat` issued at, `exp` expiry. The role is not in the token; it is read from the database for each request. Decoded sample: `03-Evidence/05-jwt-decoded-locally.txt`.

| # | Risk | Example | Fix |
|---|---|---|---|
| A01 | Broken Access Control | changing a ticket id shows another user's ticket | check ownership on the server for every request |
| A02 | Security Misconfiguration | API docs and debug output open in production | secure defaults, security headers |
| A03 | Software Supply Chain Failures | a vulnerable or fake package | lock files, audits, review new packages |
| A04 | Cryptographic Failures | passwords stored with MD5 | Argon2 or bcrypt; TLS |
| A05 | Injection | user input joined into SQL | bound parameters or an ORM |
| A06 | Insecure Design | client chooses its own role | decide rules first; server sets the role |
| A07 | Authentication Failures | tokens that never expire | short expiry, strong passwords, same message for all login failures |
| A08 | Software or Data Integrity Failures | accepting a token without checking its signature | verify signature and fixed algorithm |
| A09 | Security Logging and Alerting Failures | repeated failed logins go unnoticed | log security events and alert |
| A10 | Mishandling of Exceptional Conditions | an error shows a stack trace or lets the request through | fail closed, generic error, log details |

## Three risks in this application
| Risk | Where | Why it is a problem | Fix |
|---|---|---|---|
| Broken Access Control (real) | Day 10 API: every ticket route was open, and the client sent `requester_id` and `author_id` | anyone could read or change any ticket and act as someone else | `get_current_user`, `accessible_ticket`, owner taken from the token; `GET /users` for agents only |
| Injection (none found) | API queries use the ORM; text values are bound | not applicable to the code; shown with a controlled example (`security-examples/injection_example.py`): the unsafe query returned two rows, the bound one none | keep bound parameters; a Day 10 test stores SQL text as plain text |
| Security Misconfiguration (real) | Day 10 API: `/docs` and `/openapi.json` open by default; no security headers | shows the whole API to everyone; browsers get no protection hints | docs only with `ENABLE_DOCS=1`; nosniff, frame, referrer and cache headers; the app refuses to start with a missing or short `JWT_SECRET` |

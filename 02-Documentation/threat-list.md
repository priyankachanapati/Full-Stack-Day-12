# Threat list
| # | Threat | Mitigation | Remaining risk |
|---|---|---|---|
| 1 | An employee reads or changes another employee's ticket | one server-side check for all ticket routes, filtered list, 403 tests | an agent account has wide access |
| 2 | Password guessing or a stolen database | Argon2id with salt, 12-character minimum, same message and dummy hash for unknown users | no rate limit or lockout |
| 3 | JWT secret exposed or token stolen | secret only from the environment, not in Git; 30-minute tokens kept in memory; fixed algorithm | a stolen token works until it expires |
| 4 | Injection through text or filters | ORM with bound parameters, strict input schemas, React escapes output | new raw queries need review |
| 5 | Vulnerable dependency or unsafe configuration | lock files, audits, docs off, headers, named CORS origin, start refused without a proper secret | audits must be repeated; HTTPS is needed in deployment |

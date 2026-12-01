# Authorization test matrix
Each cell is a test in `01-Code/ticket-api/tests/test_authorization.py`; another test fails if an endpoint is missing here.

| Endpoint | Owner (employee) | Other employee | Agent | Not signed in |
|---|---|---|---|---|
| GET /tickets/{id} | 200 | 403 | 200 | 401 |
| PATCH /tickets/{id} | 200 | 403 | 200 | 401 |
| PATCH /tickets/{id}/status | 200 | 403 | 200 | 401 |
| GET /tickets/{id}/comments | 200 | 403 | 200 | 401 |
| POST /tickets/{id}/comments | 201 | 403 | 201 | 401 |
| GET /tickets | 200, own only | 200, own only | 200, all | 401 |
| POST /tickets | 201 | 201 | 201 | 401 |
| GET /users/me | 200 | 200 | 200 | 401 |
| GET /users | 403 | 403 | 200 | 401 |

Public: GET /health, POST /users (registration, always as employee), POST /token.
Invalid, expired, unsigned or otherwise wrong tokens: 401 (10 cases). Unknown role: 403. A refused change leaves the data unchanged.
Choices: employees may edit and change the status of their own tickets; a missing ticket is 404 and another user's ticket 403, as the activity asks, which shows that the id exists.

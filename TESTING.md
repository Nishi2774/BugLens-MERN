# BugLens manual testing record

Run the backend and frontend locally before testing. Use two separate accounts (one project owner/tester and one developer) to verify membership and assignment. Record the date, actual result and evidence for every scenario. Keep a test marked **Pending** until it has been performed.

| # | Scenario | Expected result | Actual result / Pass-Fail |
|---|---|---|---|
| 1 | Register with valid name, email and password (8–72 characters) | Account created; dashboard opens | Pending |
| 2 | Register with duplicate email | 409 response with clear duplicate-account message | Pending |
| 3 | Register with invalid email or short password | 400 validation response | Pending |
| 4 | Login with valid credentials | JWT returned; dashboard opens | Pending |
| 5 | Login with incorrect password | 401 response; no token stored | Pending |
| 6 | Refresh browser after login | Session remains available while token is valid | Pending |
| 7 | Create a project | Project persists and appears in project selector | Pending |
| 8 | Add second existing account as project member | Member appears in project member list | Pending |
| 9 | Add unknown email as member | Clear 404 response | Pending |
| 10 | Report bug with required fields | Bug persists and appears in bug list | Pending |
| 11 | Report bug without title or description | 400 validation response | Pending |
| 12 | Assign bug to a project member | Assignee persists after refresh | Pending |
| 13 | Attempt assignment to a non-member | 400 response; assignment unchanged | Pending |
| 14 | Change status and priority | Updated values and activity history persist | Pending |
| 15 | Add a comment | Comment and activity history persist | Pending |
| 16 | Search by title / description | Only matching issues appear | Pending |
| 17 | Filter by status and priority | Only matching issues appear | Pending |
| 18 | Delete bug as project owner or reporter | Bug removed and dashboard counts refresh | Pending |
| 19 | Delete bug as an unrelated project member | 403 response | Pending |
| 20 | Non-member requests a project's bugs or summary | Access is denied | Pending |
| 21 | Open unknown API route | JSON 404 response | Pending |
| 22 | Submit malformed JSON | JSON 400 response | Pending |
| 23 | Check API health endpoint | `GET /api/health` returns `{ "status": "ok", "service": "BugLens API" }` | Pending |

## Useful API checks

With the API running on port 5001:

```bash
curl -i http://localhost:5001/api/health
```

Register a test account (use a new email address):

```bash
curl -i -X POST http://localhost:5001/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Owner","email":"owner@example.com","password":"TestPass123","role":"tester"}'
```

Login:

```bash
curl -i -X POST http://localhost:5001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"owner@example.com","password":"TestPass123"}'
```

Copy the returned token into a local shell variable (do not publish it):

```bash
TOKEN='paste-your-test-token-here'
curl -i http://localhost:5001/api/projects \
  -H "Authorization: Bearer $TOKEN"
```

## Defect log

| ID | Defect observed | Steps to reproduce | Fix / status | Retest evidence |
|---|---|---|---|---|
| — | Add only defects actually observed during testing. | — | Pending | Pending |

## Known limitations

See the Known limitations section in `README.md`. Do not describe an untested workflow as passed.

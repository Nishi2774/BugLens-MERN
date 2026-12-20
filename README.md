# BugLens — MERN Bug Tracking Platform

BugLens is a full-stack issue tracker for software teams. Testers can report reproducible defects, project owners can organise work and add team members, and developers can manage assignments, priorities, statuses and discussion. Each bug keeps a timestamped activity history.

## Features

- User registration and login with bcrypt password hashing and JWT authentication.
- Project creation and project membership by existing user email.
- Bug create, read, update and delete workflows.
- Bug title, description, reproduction steps, expected result and actual result.
- Critical, High, Medium and Low priorities.
- Open, In Progress, Resolved and Closed statuses.
- Assignment to members of the selected project.
- Comments and timestamped activity history.
- Search and status/priority filters.
- Project dashboard statistics and charts.
- API validation, centralized errors, Helmet security headers, CORS and authentication rate limiting.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Axios, Recharts, Lucide React |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcryptjs |

## Project structure

```text
buglens/
├── client/
│   ├── src/
│   │   ├── App.jsx          # React screens and workflows
│   │   ├── api.js           # Axios client and JWT header
│   │   ├── main.jsx         # React entry point
│   │   └── styles.css       # Responsive UI
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/db.js    # MongoDB connection
│   │   ├── middleware/     # Authentication and errors
│   │   ├── models/         # User, Project and Bug schemas
│   │   ├── routes/         # Auth, project and bug APIs
│   │   └── server.js       # Express entry point
│   └── .env.example
├── TESTING.md
└── README.md
```

## Requirements

- Node.js 18 or newer and npm.
- MongoDB Community Server running locally, or a MongoDB Atlas connection string.

## Run locally on macOS

Open two Terminal windows. Do not commit either `.env` file to Git.

### 1. Start MongoDB

Start your existing MongoDB service if it is not already running. Verify it with:

```bash
mongosh --quiet --eval 'db.runCommand({ ping: 1 })'
```

A successful response includes `ok: 1`.

### 2. Configure and start the backend

```bash
cd buglens/server
npm install
cp .env.example .env
```

Set the backend environment values in `server/.env`:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/buglens
JWT_SECRET=replace_with_a_random_secret_of_at_least_32_characters
CLIENT_URL=http://localhost:5174
```

Generate a private JWT secret with `openssl rand -hex 32`. Do not share it or commit it.

Start the API:

```bash
npm run dev
```

Health check: `http://localhost:5001/api/health`.

### 3. Configure and start the frontend

In a second Terminal window:

```bash
cd buglens/client
npm install
```

Create `client/.env` containing:

```env
VITE_API_URL=http://localhost:5001/api
```

Start React/Vite:

```bash
npm run dev -- --port 5174
```

Open `http://localhost:5174`.

If Vite selects another port, update both `client/.env` (`VITE_API_URL` only if the API address changes) and backend `server/.env` (`CLIENT_URL` must match the browser origin), then restart both development servers.

## API overview

All routes except registration, login and health require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current authenticated user |
| GET / POST | `/api/projects` | List / create projects |
| GET | `/api/projects/users/directory?project=<id>` | List members of a project for assignment |
| POST | `/api/projects/:id/members` | Add an existing user by email (owner only) |
| GET | `/api/projects/:id/summary` | Project dashboard counts |
| GET / POST | `/api/bugs` | List / report bugs |
| GET / PATCH / DELETE | `/api/bugs/:id` | Read / update / delete a bug |
| POST | `/api/bugs/:id/comments` | Add a comment |

Bug list query parameters: `project`, `status`, `priority`, `assignee=me` and `search`.

## Validation and access rules

- Registration validates name, email and password length; passwords are hashed before storage.
- Bug creation requires title, description and a project the current user belongs to.
- Status and priority values are restricted to the supported enums.
- An assignee must be a member of the selected project.
- Project and bug access is checked in the API, not only in the UI.
- The project user directory returns only users who share the selected project; password fields are never selected.
- Unknown routes and invalid requests return JSON errors. Internal server errors do not expose stack traces or database details to clients.
- Authentication endpoints are rate-limited.

## Testing

Follow the reproducible scenarios in [TESTING.md](./TESTING.md). Record only results you personally observe. Also run backend syntax checks:

```bash
cd server
for file in src/server.js src/config/db.js src/middleware/*.js src/models/*.js src/routes/*.js; do node --check "$file" || exit 1; done
```

Then run the app and test registration, login, project creation, adding a second user, bug CRUD, assignment, comments, search, filters, refresh persistence and access denial for non-members. See `TESTING.md` for the detailed matrix and example API requests.

## Known limitations

- Project members must already have BugLens accounts; invitation emails are not implemented.
- Authentication tokens are stored in browser local storage. For production, use secure httpOnly cookies, refresh-token rotation and CSRF protections.
- File/screenshot attachments, password reset, email notifications, automated end-to-end tests and deployment pipeline are not included.
- This is an assessment project, not a production security-reviewed service.

## Screenshots / demo

Add genuine screenshots captured from the running application before submission:

1. Login / registration.
2. Dashboard with project statistics.
3. All bugs with search and filters.
4. Report bug form.
5. Bug details showing assignment, comments and activity history.
6. Projects page showing project members.

Do not use mock screenshots or claim a workflow passed unless you ran it.

## Code0 development experience (required assessment evidence)

Use the Code0 VS Code extension during your actual development. Replace this table with your real prompts, actions and verification. Never claim Code0 was used for a task unless you personally used it.

| Activity | Code0 prompt / task (fill with actual prompt) | What I independently checked | Actual outcome |
|---|---|---|---|
| Codebase understanding | Pending | Trace React request → Express route → Mongoose model | Pending |
| API validation review | Pending | Try missing fields, invalid IDs and non-member access | Pending |
| UI workflow review | Pending | Test forms, loading/error states and responsive layout | Pending |
| Debugging | Pending | Reproduce issue, inspect API response and database result | Pending |
| Test planning | Pending | Execute manual test cases and record evidence | Pending |

## Submission checklist

- [ ] Both frontend and backend run locally.
- [ ] All critical manual tests in `TESTING.md` have actual results.
- [ ] Code0 extension used and 3–5 genuine activities documented above.
- [ ] Genuine screenshots or a short demo recording added.
- [ ] `.env` files and secrets excluded from Git.
- [ ] Public GitHub repository created and pushed.
- [ ] README reviewed and repository URL shared with Frigga Cloud.

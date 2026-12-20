# CodeZero AI Development Activities – BugLens

## Activity 1: Complete Project Architecture Analysis

**Tool used:** CodeZero

**Objective:** Understand the complete architecture of the BugLens MERN application.

**Work performed:**
Used CodeZero to analyse the project structure and understand:
- React frontend and its components.
- Node.js and Express.js backend.
- MongoDB database and Mongoose models.
- Authentication using JWT and bcrypt.
- API routes and communication between frontend and backend.
- How application data moves through the system.

**Outcome:**
Understood the overall application architecture and how the frontend, backend, database and authentication system work together.

**Code changes:** None. This activity was an architecture analysis.

---

## Activity 2: Authentication and JWT Security Analysis

**Tool used:** CodeZero

**Objective:** Review the authentication system and understand how user login and security are implemented.

**Work performed:**
Used CodeZero to analyse:
- User registration and login.
- Password hashing using bcrypt.
- JWT generation and token expiry.
- Authentication middleware.
- Bearer token usage in API requests.
- Frontend token storage and authenticated requests.
- Protected routes and access control.

**Key findings:**
- Passwords are hashed before storage.
- JWT tokens are used to authenticate API requests.
- Protected backend routes verify the user's token.
- The frontend attaches the token to authenticated API requests.
- Additional improvements could include more secure token storage and password recovery.

**Outcome:**
Improved understanding of authentication, authorization and security considerations in a MERN application.

**Code changes:** None. This activity was an authentication and security review.

---

## Activity 3: Bug Management Module Code Review

**Tool used:** CodeZero

**Objective:** Review the BugLens bug-management module and identify implementation details, potential issues and testing improvements.

**Files analysed:**
- `server/src/routes/bugs.js`
- `server/src/models/Bug.js`
- `server/src/routes/projects.js`
- `server/src/middleware/auth.js`
- `server/src/middleware/errors.js`
- `client/src/App.jsx`
- `client/src/api.js`

**Work performed:**
Used CodeZero to analyse the bug-management workflow, including:
- Creating and listing bugs.
- Editing bug details.
- Updating priority and status.
- Assigning bugs to developers.
- Deleting bugs and authorization checks.
- Comments and activity history.
- Input validation and error handling.

**Key findings:**
- Project membership is checked when accessing project-related bugs.
- Assignees must belong to the relevant project.
- Bug deletion has authorization restrictions.
- Bug updates and comments are recorded in activity history.
- Input validation and centralized error handling are implemented.
- Pagination and additional automated API tests would improve the application.

**Outcome:**
Improved understanding of the bug-management workflow, authorization rules, edge cases and possible improvements.

**Code changes:** None. This activity was a code review and analysis.

---

## Overall Learning

These activities helped me understand the architecture, authentication, security and bug-management workflow of BugLens. CodeZero was used as an AI-assisted development and code-analysis tool to support my understanding and review of the project.

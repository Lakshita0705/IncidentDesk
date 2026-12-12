# IncidentDesk
A MERN app for DevOps teams to record service incidents and follow them to resolution.

## Features
- Open incidents with a service and severity (SEV1–SEV3)
- Move them through Open, Investigating and Resolved
- Automatic timeline entries, plus manual notes
- Active incident count and mean time to resolve
- Validation and error handling

## Technologies
MongoDB, Mongoose, Express, React (Vite), Node.js

## Architecture
React (5173) → Vite proxy → Express API (5000) → MongoDB

| Method | Route | Purpose |
|---|---|---|
| GET, POST | /api/incidents | List, create |
| PATCH | /api/incidents/:id/status | Change status |
| POST | /api/incidents/:id/notes | Add note |
| DELETE | /api/incidents/:id | Delete |

## Run in GitHub Codespaces (nothing to install)
Code → Codespaces → Create codespace on main. Then in two terminals:

    cd server && npm start
    cd client && npm run dev

Open the forwarded port 5173.

## Run locally
Needs Node.js 18+ and MongoDB. Copy `server/.env.example` to `server/.env`, run `npm install` in `server` and `client`, then the commands above.

## Testing
`cd server && npm test` runs the API workflow against a separate test database, which it wipes first. Outside Codespaces, set `TEST_MONGODB_URI`.

## Known limitations
No authentication, no pagination, incidents cannot be edited after creation.

## Screenshots
TODO

## AI development experience
An AI assistant (Claude) generated the initial code.

### Code0 tasks
TODO: 3–5 tasks, each with what was asked, how it helped, what was verified and the outcome.

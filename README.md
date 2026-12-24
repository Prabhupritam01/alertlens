# AlertLens
A small MERN app that groups repeated alerts and shows which ones are mostly noise.

## Features
- Repeated alerts are grouped into one open incident
- Acknowledge and resolve incidents
- Noisy alert report with simple advice
- Input validation and error handling

## Technologies
MongoDB, Express, React, Node.js, Mongoose, Vite

## Architecture
Alert script and React app -> Express REST API -> MongoDB

| Method | Path | Purpose |
|---|---|---|
| POST | /api/alerts | Receive a `fire` or `clear` alert |
| GET | /api/incidents | List open incidents |
| PATCH | /api/incidents/:id/acknowledge or resolve | Update an incident |
| GET | /api/noise | Noise report |

## Setup and run
Needs Node 22.9 or newer, and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env   # set MONGO_URI
    npm start
    # second terminal
    cd client && npm install && npm run dev
    # third terminal
    cd server && npm run send

Open http://localhost:5173. Tests: `cd server && npm test`

## Testing
Unit tests cover validation and the noise rule. I manually checked that alerts are grouped, that two simultaneous clear requests return 201 and 404, and that both screens show the data.

## Known limitations
- No login or API key, so run it locally only
- Page refreshes every 3 seconds instead of live updates
- Noise rule is a fixed threshold and ignores time of day
- Lists are not paginated

## Screenshots
![Problems right now](screenshots/problems.png)

![Noisy alerts](screenshots/noisy.png)

## AI development experience
I used Claude to choose the idea and generate the first version of the code, and to guide setup. I then used Code0 to understand, fix and improve it, and checked the results myself.

### Code0 tasks (3 to 5)
1. **Understanding the API.** I asked Code0 to explain `app.js` and compared its answer with the code. One claim about simultaneous `clear` alerts was wrong, because `clear()` read and saved in separate steps. Outcome: I identified a race condition.

2. **Fixing the race condition.** I asked Code0 to make `clear()` atomic, and it used `findOneAndUpdate`. Its unit tests did not cover `clear()`, so I restarted the server and sent two simultaneous requests. Outcome: one returned 201 and the other 404.

3. **Fixing wording in the screens.** I asked Code0 to show "time" for 1 and "times" otherwise. I sent one test alert and checked the screen. Outcome: a count of 1 now reads "1 time".
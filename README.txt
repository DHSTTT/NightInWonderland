PROM SEATING + VOTING APP

FILES
- index.html: website
- server.js: local server and login/vote API
- seats.txt: seating data (you fill this using the format below)
- votes.json: created automatically when the first vote-status request is made

IMPORTANT
A normal HTML page cannot safely append to a local file. This app uses a tiny Node.js server so votes are saved to votes.json on your computer. It is intended for a trusted local network / testing, not public deployment as-is.

1. Install Node.js (https://nodejs.org/)
2. Open a terminal in this folder and run:
     npm install
     npm start
3. Open http://localhost:3000

SEATS.TXT FORMAT
Use one attendee per line. The first attendee in each block is the table representative.
Leave one blank line between tables.
Put square brackets around every guy's name; do not bracket girls.
Keep the class in parentheses. Example:

Tng Yue En (6C32)
Chai Zi Ying (6C32)
[Miguel Loo Zi Heng (6C32)]
[Jayven Tan Shao Jun (6C32)]

Long Jiaying (6C31)
Tan Kai Xuan Charlene (6C39)
[Jasper Example (6C31)]

USERNAME + PASSWORD
- Username is the attendee's full name with spaces removed (case-insensitive).
- Password is the initials of the name, generated from the name words (case-insensitive).
- Names in seats.txt must be unique.

VOTING
- Each logged-in attendee can submit once.
- One guy is selected for King and one girl for Queen.
- votes.json stores voter, selected candidates and timestamp. Keep this file private.
- This is a simple convenience login, NOT secure identity verification. Initials are guessable, so do not expose this app publicly or treat votes as confidential/official. Anyone who knows another attendee's name and initials could impersonate them.
- For real event-wide voting, deploy behind HTTPS with proper authentication, admin controls, rate limiting, backups and a database. Do not use this starter unchanged for a public internet deployment.

EDITING THE SEATING DATA
Edit seats.txt and refresh the page. The server reads it each time the data endpoint is requested.

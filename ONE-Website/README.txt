ONE — VISUAL STUDIO PROJECT
===========================

WHAT IS INCLUDED
- index.html: the ONE website
- style.css: the design
- script.js: add and display messages
- server.js: the small server and shared message storage
- data/messages.json: created automatically to store messages

RUN IT ON YOUR COMPUTER
1. Install Node.js 18 or newer if it is not already installed.
2. Open the ONE-Website folder in Visual Studio Code.
3. Open Terminal > New Terminal.
4. Type: node server.js
5. Open your browser at: http://localhost:3000

You do not need Live Server. The Node server runs the website and its message board together.

IMPORTANT — MAKING ONE WORLDWIDE
The project works locally on your computer. For people around the world to use the same board,
the server must be deployed to an internet hosting service that runs Node.js. Upload the whole
project folder to that service and use its public website address. Keep the data folder on a
persistent disk/volume: some hosting services erase local files when they restart or redeploy.
If the host does not provide persistent disk storage, the messages may be lost.

This project intentionally has no Google Apps Script connection, browser add-ons, accounts,
likes, comments, or extra features. Messages are public and anyone who can access the live site
can read them. The server keeps the latest 5,000 messages.

SECURITY / MODERATION
This is a basic public message board. Before promoting it widely, add moderation, spam controls,
abuse reporting, backups, and rate limiting. Do not post private or sensitive information.

# Bulletin Board System

A small internal web application for managing visual content shown on shared factory displays.

The project started from a real operational need: instead of updating each display separately, content can be managed from one place and picked up by the display clients automatically.

## Main features

- Add, edit, archive, restore and delete bulletin items
- Schedule content by start and end date/time
- Set display duration and priority order
- Automatic cleanup and re-ranking of expired items
- Preview screen that follows the same presentation logic as the display screen
- Full-screen display mode for kiosk-style clients
- Image upload with basic file validation
- Central server so multiple display clients can read the same content

## Tech stack

**Frontend:** React, React Router  
**Backend:** Node.js, Express  
**Storage:** JSON-based post storage and local image files  
**Other:** Multer, REST endpoints

## Project structure

```text
client/   React administration, preview and display screens
server/   Express API, scheduling logic and image handling
```

Runtime bulletin data and uploaded images are intentionally excluded from the repository. The server creates an empty `posts.json` file on first run.

## Running locally

### Server

```bash
cd server
npm install
npm start
```

The API runs on `http://localhost:4000` by default.

### Client

```bash
cd client
npm install
npm start
```

The client runs on `http://localhost:3000` by default.

For a client running on another machine, set the server address in a local environment file:

```env
REACT_APP_SERVER_URL=http://<server-address>:4000
```

Then restart the React development server.

## Notes

This repository contains a cleaned portfolio version of the project. It does not include internal factory data, network addresses or production content.

The application was developed as a working prototype and was tested with multiple client computers receiving updates from the same server.

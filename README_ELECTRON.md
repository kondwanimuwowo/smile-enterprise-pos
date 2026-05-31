# Smile Enterprise POS - Desktop Edition

This application has been converted to a standalone Electron desktop app.

## Prerequisites
- Node.js installed

## Development
To run the app in development mode (with hot-reload for frontend and backend):

```bash
npm run dev
```

This will:
1. Start the Express backend (Port 3000)
2. Start the React Frontend (Port 5173)
3. Launch the Electron window

## Building for Production
To build the standalone `.exe` installer:

```bash
npm run dist
```

The installer will be created in the `dist-electron` folder.

## Architecture
- **Electron Main Process**: `electron/main.js` - Manages the window and spawns the backend.
- **Backend API**: `backend/src/` - Compiled to `backend/dist` and runs inside the Electron app.
- **Frontend**: `frontend/src/` - Compiled to `frontend/dist` and served statically by Electron.
- **Database**: SQLite database stored in your user data folder (`%APPDATA%/smile-enterprise-pos/smile-pos.db`).

## Database Management
On the first run, the app will copy a seed database (`backend/prisma/data/dev.db`) to the user data folder if no database exists.
To reset the database, simply delete `smile-pos.db` from your AppData folder. 

### Schema updates in production
The packaged app runs `prisma migrate deploy` against the user-data database on startup. When you ship a new version with schema changes, the DB will be migrated automatically the first time the updated app launches.

### Ports & health check
- Backend runs inside Electron (default: port 3000) and the app waits for `/api/health` before loading the UI. If port 3000 is blocked, set `PORT` in the environment before launching the app.

### Backup
- Use the existing backup script to copy `%APPDATA%/smile-enterprise-pos/smile-pos.db` to a safe location.

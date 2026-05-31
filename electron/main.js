const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawnSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

// Packaged detection: simplest and most reliable
const isDev = !app.isPackaged;

// Handle creating/removing shortcuts on Windows when installing/uninstalling
let squirrelStartup = false;
try {
    // This package exists only in built/installed apps; wrap to avoid dev error.
    // eslint-disable-next-line global-require
    squirrelStartup = require('electron-squirrel-startup');
} catch (_) {
    squirrelStartup = false;
}
if (squirrelStartup) {
    app.quit();
}

let mainWindow;

// Database path setup
const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'smile-pos.db');
const dbUrl = `file:${dbPath}`;

function getOrCreateJwtSecret() {
    const configPath = path.join(userDataPath, 'app-config.json');
    let config = {};
    if (fs.existsSync(configPath)) {
        try { config = JSON.parse(fs.readFileSync(configPath, 'utf8')); } catch (_) {}
    }
    if (!config.jwtSecret) {
        config.jwtSecret = crypto.randomBytes(64).toString('hex');
        fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    }
    return config.jwtSecret;
}

function ensureSeedDb() {
    if (fs.existsSync(dbPath)) return;
    const dbName = 'dev.db';
    const potentialPaths = [
        path.join(__dirname, '../backend/prisma/data', dbName), // dev
        path.join(process.resourcesPath, 'backend/prisma/data', dbName), // packaged
        path.join(__dirname, 'backend/prisma/data', dbName) // fallback
    ];

    for (const seedPath of potentialPaths) {
        if (fs.existsSync(seedPath)) {
            try {
                fs.copyFileSync(seedPath, dbPath);
                console.log(`Seeded database copied from ${seedPath}`);
                return;
            } catch (err) {
                console.error('Failed to copy seed database:', err);
            }
        }
    }
    console.warn('WARNING: Could not find seed database. Prisma may fail if DB is missing.');
}

function runPrismaMigrations() {
    const backendDir = path.join(__dirname, '..', 'backend');
    const prismaCmd =
        process.platform === 'win32'
            ? path.join(backendDir, 'node_modules', '.bin', 'prisma.cmd')
            : path.join(backendDir, 'node_modules', '.bin', 'prisma');

    if (!fs.existsSync(prismaCmd)) {
        console.warn('Prisma CLI not found; skipping migrations.');
        return;
    }

    console.log('Running Prisma migrations against user DB...');
    const result = spawnSync(prismaCmd, ['migrate', 'deploy'], {
        cwd: backendDir,
        env: { ...process.env, DATABASE_URL: dbUrl },
        stdio: 'inherit'
    });

    if (result.error) {
        console.error('Failed to run Prisma migrations:', result.error);
    }
}

// Ensure backend resources are found
const backendDistPath = path.join(__dirname, '../backend/dist/server.js');

function resolveIndexHtml() {
    const candidates = [
        path.join(__dirname, '../frontend/dist/index.html'), // dev build layout
        path.join(process.resourcesPath, 'frontend/dist/index.html'), // packaged (asar disabled)
        path.join(process.resourcesPath, 'app/frontend/dist/index.html'), // packaged (asar default)
    ];

    for (const p of candidates) {
        if (fs.existsSync(p)) return p;
    }
    return null;
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            nodeIntegration: false, // Security best practice
            contextIsolation: true,  // Security best practice
            preload: path.join(__dirname, 'preload.js') // Future proofing
        },
    });

    if (isDev) {
        // Use standard URL for dev
        mainWindow.loadURL('http://localhost:5173');
        // mainWindow.webContents.openDevTools();
    } else {
        const indexPath = resolveIndexHtml();
        if (!indexPath) {
            mainWindow.loadURL('data:text/html,Could not locate frontend/dist/index.html');
        } else {
            // In production, we load the file. HashRouter in App.tsx will handle the routing.
            const fileUrl = pathToFileURL(indexPath).href;
            mainWindow.loadURL(fileUrl);
        }
    }

    mainWindow.webContents.on('did-fail-load', (_e, code, desc) => {
        console.error('Renderer failed to load', { code, desc });
        if (!isDev) {
            mainWindow.loadURL(`data:text/html,Failed to load UI. Code: ${code} - ${desc}`);
        }
    });
}

function waitForBackend(port = 3000, retries = 30, delayMs = 300) {
    return new Promise((resolve, reject) => {
        const attempt = (count) => {
            const req = http.get(`http://localhost:${port}/api/health`, (res) => {
                if (res.statusCode === 200) {
                    resolve(true);
                } else if (count <= 0) {
                    reject(new Error('Backend not ready'));
                } else {
                    setTimeout(() => attempt(count - 1), delayMs);
                }
            });
            req.on('error', () => {
                if (count <= 0) reject(new Error('Backend not reachable'));
                else setTimeout(() => attempt(count - 1), delayMs);
            });
        };
        attempt(retries);
    });
}

app.whenReady().then(async () => {
    if (!isDev) {
        console.log('Production mode detected. Starting internal backend...');
        try {
            ensureSeedDb();
            // Keep user DB schema aligned with app version on install/upgrade.
            runPrismaMigrations();

            process.env.DATABASE_URL = dbUrl;
            process.env.PORT = process.env.PORT || 3000;
            process.env.JWT_SECRET = getOrCreateJwtSecret();
            process.env.NODE_ENV = 'production';

            require(backendDistPath);
            await waitForBackend(process.env.PORT);
            console.log('Backend is up and responding.');
        } catch (e) {
            console.error('Failed to start internal backend:', e);
        }
    } else {
        console.log('Dev mode detected. Backend should be running separately.');
    }

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

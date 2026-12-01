import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '../..');
const DATA_DIR = path.join(BACKEND_ROOT, 'data', 'db');
const LOG_DIR = path.join(BACKEND_ROOT, 'data');

function isPortOpen(host, port, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let settled = false;

    const done = (result) => {
      if (!settled) {
        settled = true;
        socket.destroy();
        resolve(result);
      }
    };

    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
    socket.connect(port, host);
  });
}

function findLocalMongodBinary() {
  const cacheDir = path.join(BACKEND_ROOT, 'node_modules', '.cache', 'mongodb-memory-server');
  if (fs.existsSync(cacheDir)) {
    const entries = fs.readdirSync(cacheDir);
    const exe = entries.find((name) => /^mongod.*\.exe$/i.test(name) || name === 'mongod');
    if (exe) {
      return path.join(cacheDir, exe);
    }
  }
  return null;
}

export async function ensureLocalMongo(uri = process.env.MONGODB_URI) {
  if (!uri) return;

  const isLocalUri = /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(uri.trim());
  if (!isLocalUri) return;

  const portMatch = uri.match(/^mongodb:\/\/(?:127\.0\.0\.1|localhost):(\d+)/i);
  const port = portMatch ? Number(portMatch[1]) : 27017;

  if (await isPortOpen('127.0.0.1', port)) {
    return;
  }

  const mongodBin = findLocalMongodBinary();
  if (!mongodBin) {
    return;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const logPath = path.join(LOG_DIR, 'mongod.log');
  const logFd = fs.openSync(logPath, 'a');

  console.log(`Starting local persistent MongoDB on 127.0.0.1:${port}...`);
  const child = spawn(
    mongodBin,
    ['--dbpath', DATA_DIR, '--port', String(port), '--bind_ip', '127.0.0.1'],
    {
      detached: true,
      stdio: ['ignore', logFd, logFd],
      windowsHide: true,
    }
  );
  child.unref();
  fs.closeSync(logFd);

  // Wait up to 10s for MongoDB to accept connections
  for (let i = 0; i < 40; i += 1) {
    if (await isPortOpen('127.0.0.1', port, 250)) {
      return;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
}

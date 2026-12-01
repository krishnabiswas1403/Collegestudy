import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { ensureLocalMongo } from './utils/ensureLocalMongo.js';
import app from './app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('Fatal error: JWT_SECRET is not defined in environment variables.');
    process.exit(1);
  }

  await ensureLocalMongo(process.env.MONGODB_URI);
  await connectDB(process.env.MONGODB_URI);

  app.listen(PORT, () => {
    console.log(`StudyFlow backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start StudyFlow backend:', error.message);
  process.exit(1);
});

import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const { MONGODB_URI, PORT = 5000 } = process.env;
if (!MONGODB_URI) { console.error('Set MONGODB_URI in server/.env'); process.exit(1); }

try {
  await mongoose.connect(MONGODB_URI);
  app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
} catch (e) {
  console.error('MongoDB connection failed:', e.message);
  process.exit(1);
}

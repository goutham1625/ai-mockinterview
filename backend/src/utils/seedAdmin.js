import 'dotenv/config';
import connectDB from '../config/db.js';
import { upsertAdmin } from '../models/User.js';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
await connectDB();

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required');

await upsertAdmin({ name: 'Platform Admin', email, password });
console.log(`Admin ready: ${email}`);
process.exit(0);

import mongoose from 'mongoose';
import { app } from './app.js';
import { Incident } from './model.js';

const { MONGO_URI = 'mongodb://127.0.0.1:27017/alertlens', PORT = 4000 } = process.env;

await mongoose.connect(MONGO_URI);
await Incident.init(); // make sure the unique index exists
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

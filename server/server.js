
import 'dotenv/config';
import connectDB from './config/db.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import app from './app.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  initFirebaseAdmin();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

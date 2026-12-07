import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const initFirebaseAdmin = () => {
  if (getApps().length > 0) {
    return getAuth();
  }

  try {
    const serviceAccountPath = path.join(__dirname, '..', 'firebase-service-account.json');
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

    initializeApp({
      credential: cert(serviceAccount)
    });
    console.log('✅ Firebase Admin SDK initialized');
    return getAuth();
  } catch (error) {
    console.error('❌ Firebase Admin Init Error:', error.message);
    return null;
  }
};
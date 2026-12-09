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

    if (fs.existsSync(serviceAccountPath)) {
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      initializeApp({ credential: cert(serviceAccount) });
    } else if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        })
      });
    } else if (process.env.FIREBASE_PROJECT_ID) {
      // ID token verification only needs projectId to fetch Google's public certs
      initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
    } else {
      throw new Error(
        'Missing firebase-service-account.json or FIREBASE_PROJECT_ID in server/.env'
      );
    }

    console.log('✅ Firebase Admin SDK initialized');
    return getAuth();
  } catch (error) {
    console.error('❌ Firebase Admin Init Error:', error.message);
    return null;
  }
};
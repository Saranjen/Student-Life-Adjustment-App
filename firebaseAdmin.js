// firebaseAdmin.js
import { initializeApp, applicationDefault, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const serviceAccount = require('./serviceAccountKey.json');


// Use default credentials if running on Firebase Hosting or Google Cloud
// If running locally, use a service account instead:
initializeApp({
    credential: cert(serviceAccount),  // OR if needed:
  // credential: cert('./path-to-service-account.json'),
});

const adminAuth = getAuth();

export { adminAuth };

const { initializeApp, cert } = await import("firebase-admin/app");
const { getAuth } = await import("firebase-admin/auth");

import serviceAccount from './serviceAccountKey.json' with { type: 'json' };


initializeApp({
  credential: cert(serviceAccount),
});

const adminAuth = getAuth();
export { adminAuth };

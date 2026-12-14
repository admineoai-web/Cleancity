const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

if (!getApps().length) {
  const emulatorHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const key = process.env.FB_SERVICE_KEY?.trim();
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;

  try {
    if (emulatorHost) {
      const projectId = process.env.GCLOUD_PROJECT || "demo-cleanliness";
      initializeApp({ projectId });
      console.log(`Firebase Admin using Auth Emulator on ${emulatorHost} (Project: ${projectId})`);
    } else if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
      initializeApp({
        credential: cert({
          projectId: FIREBASE_PROJECT_ID,
          clientEmail: FIREBASE_CLIENT_EMAIL,
          privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
        }),
      });
      console.log("Firebase Admin initialized with service account:", FIREBASE_PROJECT_ID);
    } else if (key) {
      const decoded = Buffer.from(key, "base64").toString("utf8");
      initializeApp({ credential: cert(JSON.parse(decoded)) });
      console.log("Firebase Admin initialized from FB_SERVICE_KEY.");
    } else {
      console.warn("Firebase Admin NOT initialized: set FIREBASE_AUTH_EMULATOR_HOST or FIREBASE_* credentials.");
    }
  } catch (err) {
    console.error("Firebase Admin init failed:", err.message);
  }
}

module.exports = { getAuth };

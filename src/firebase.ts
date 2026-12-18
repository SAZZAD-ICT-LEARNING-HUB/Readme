import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);

const firestoreDatabaseId = (firebaseConfig as any).firestoreDatabaseId;

// Initialize Firestore with custom database ID and long polling auto-detection for reliable connections
export const db = firestoreDatabaseId
  ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, firestoreDatabaseId)
  : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });

export const auth = getAuth(app);


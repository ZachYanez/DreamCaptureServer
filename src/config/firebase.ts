import { initializeApp, cert, ServiceAccount, getApps, App } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { config } from './index.js';

let firebaseApp: App | null = null;

export function getFirebaseApp(): App {
  if (!firebaseApp) {
    const credentials: ServiceAccount = {
      projectId: config.firebase.projectId,
      clientEmail: config.firebase.clientEmail,
      privateKey: config.firebase.privateKey,
    };

    const apps = getApps();
    firebaseApp = apps.length ? apps[0] : initializeApp({
      credential: cert(credentials),
      storageBucket: config.firebase.storageBucket,
    });
  }
  return firebaseApp;
}

export function getFirebaseStorage() {
  return getStorage(getFirebaseApp()).bucket();
}

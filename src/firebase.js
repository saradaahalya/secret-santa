import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyD6_IpTueil9EVqUkZheebCnHZz4hYTGQc',
  authDomain: 'secret-santa-43939.firebaseapp.com',
  projectId: 'secret-santa-43939',
  storageBucket: 'secret-santa-43939.firebasestorage.app',
  messagingSenderId: '250916338147',
  appId: '1:250916338147:web:701a7bc3f3ec28844448d6',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

let signInPromise;

export async function ensureSignedIn() {
  await auth.authStateReady();

  if (auth.currentUser) {
    return auth.currentUser;
  }

  if (!signInPromise) {
    signInPromise = signInAnonymously(auth)
      .then(({ user }) => user)
      .finally(() => {
        signInPromise = undefined;
      });
  }

  return signInPromise;
}

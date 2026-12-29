import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { env } from './env';

const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(env.firebase);

export const auth = getAuth(firebaseApp);
export default firebaseApp;

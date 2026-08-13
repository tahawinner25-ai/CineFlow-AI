import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = async (): Promise<User | null> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    if (result.user) {
      // Save user profile to Firestore
      const db = getDatabase();
      await setDoc(
        doc(db, 'users', result.user.uid),
        {
          id: result.user.uid,
          name: result.user.displayName || 'Creator',
          email: result.user.email || '',
          photoURL: result.user.photoURL || '',
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }
    return result.user;
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
};

export const signOutUser = async () => {
  return signOut(auth);
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Firestore Database with specific databaseId if configured
export const getDatabase = () => {
  const databaseId = (firebaseConfig as any).firestoreDatabaseId;
  if (databaseId && databaseId !== '(default)') {
    return getFirestore(app, databaseId);
  }
  return getFirestore(app);
};

// Firestore helper functions
export interface SavedCreation {
  id?: string;
  userId: string;
  type: 'image' | 'video' | 'music' | 'script' | 'vfx';
  title: string;
  prompt: string;
  mediaUrl: string;
  aspectRatio?: string;
  resolution?: string;
  createdAt?: any;
}

export const saveCreationToFirestore = async (creation: SavedCreation) => {
  const db = getDatabase();
  const docRef = await addDoc(collection(db, 'creations'), {
    ...creation,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const getUserCreationsFromFirestore = async (userId: string): Promise<SavedCreation[]> => {
  try {
    const db = getDatabase();
    const q = query(
      collection(db, 'creations'),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const creations: SavedCreation[] = [];
    querySnapshot.forEach((docSnap) => {
      creations.push({ id: docSnap.id, ...docSnap.data() } as SavedCreation);
    });
    return creations.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    console.error('Error fetching user creations from Firestore:', err);
    return [];
  }
};

export interface SavedChatSession {
  id?: string;
  userId: string;
  prompt: string;
  reply: string;
  sources?: { title: string; uri: string }[];
  creatorType?: string;
  createdAt?: string;
}

export const saveChatSessionToFirestore = async (chat: SavedChatSession) => {
  const db = getDatabase();
  const docRef = await addDoc(collection(db, 'chatSessions'), {
    ...chat,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const saveLocationToFirestore = async (location: any) => {
  const db = getDatabase();
  const docRef = await addDoc(collection(db, 'locations'), {
    ...location,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const getUserChatSessionsFromFirestore = async (userId: string): Promise<SavedChatSession[]> => {
  try {
    const db = getDatabase();
    const q = query(
      collection(db, 'chatSessions'),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(q);
    const chats: SavedChatSession[] = [];
    querySnapshot.forEach((docSnap) => {
      chats.push({ id: docSnap.id, ...docSnap.data() } as SavedChatSession);
    });
    return chats.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  } catch (err) {
    console.error('Error fetching chat sessions from Firestore:', err);
    return [];
  }
};

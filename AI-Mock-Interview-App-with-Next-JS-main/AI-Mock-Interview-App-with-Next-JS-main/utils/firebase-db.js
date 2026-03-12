import { db } from '../lib/firebase-client';
import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { collections } from './firebase-schema';

// MockInterview operations
export const createMockInterview = async (data) => {
  const docRef = await addDoc(collection(db, collections.mockInterviews), {
    ...data,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const getMockInterview = async (id) => {
  const docRef = doc(db, collections.mockInterviews, id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};

export const getMockInterviewsByUser = async (createdBy) => {
  const q = query(
    collection(db, collections.mockInterviews),
    where('createdBy', '==', createdBy),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// UserAnswer operations
export const createUserAnswer = async (data) => {
  const docRef = await addDoc(collection(db, collections.userAnswers), {
    ...data,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

export const getUserAnswers = async (mockId) => {
  const q = query(
    collection(db, collections.userAnswers),
    where('mockIdRef', '==', mockId)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// UserProfile operations
export const createUserProfile = async (data) => {
  const docRef = await addDoc(collection(db, collections.userProfiles), {
    ...data,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  return docRef.id;
};

export const getUserProfile = async (email) => {
  const q = query(
    collection(db, collections.userProfiles),
    where('email', '==', email),
    limit(1)
  );
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  return null;
};

export const updateUserProfile = async (id, data) => {
  const docRef = doc(db, collections.userProfiles, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: new Date()
  });
};

// Generic operations
export const getDocument = async (collectionName, id) => {
  const docRef = doc(db, collectionName, id);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null;
};

export const updateDocument = async (collectionName, id, data) => {
  const docRef = doc(db, collectionName, id);
  await updateDoc(docRef, data);
};

export const deleteDocument = async (collectionName, id) => {
  const docRef = doc(db, collectionName, id);
  await deleteDoc(docRef);
};

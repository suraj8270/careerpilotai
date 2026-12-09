
import { useEffect, useRef, useState } from 'react';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';

import { auth, googleProvider } from '../config/firebase';
import api from '../services/api';
import { AuthContext } from './useAuth';

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingNameRef = useRef('');
  const syncInFlightRef = useRef(null);

  const syncWithBackend = async (user, customName = '') => {
    if (!user) {
      setDbUser(null);
      return null;
    }

    const resolvedName = customName || pendingNameRef.current || user.displayName || '';
    if (syncInFlightRef.current) {
      return syncInFlightRef.current;
    }

    const syncPromise = (async () => {
      try {
        const token = await user.getIdToken();

        const { data } = await api.post(
          '/auth/sync',
          { name: resolvedName },
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (customName || pendingNameRef.current) {
          pendingNameRef.current = '';
        }
        setDbUser(data.user);
        return data.user;
      } catch (error) {
        console.error('Backend user sync failed:', error.response?.data || error.message);
        setDbUser(null);
        return null;
      } finally {
        syncInFlightRef.current = null;
      }
    })();

    syncInFlightRef.current = syncPromise;
    return syncPromise;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      try {
        if (user) {
          await syncWithBackend(user);
        } else {
          setDbUser(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const registerWithEmail = async (name, email, password) => {
    pendingNameRef.current = name.trim();
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(result.user, {
        displayName: name.trim()
      });

      setFirebaseUser(result.user);
      await syncWithBackend(result.user, name.trim());

      return result.user;
    } catch (err) {
      pendingNameRef.current = '';
      throw err;
    }
  };

  const loginWithEmail = async (email, password) => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    setFirebaseUser(result.user);
    await syncWithBackend(result.user);
    return result.user;
  };

  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    setFirebaseUser(result.user);
    await syncWithBackend(result.user);
    return result.user;
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setFirebaseUser(null);
    setDbUser(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      return syncWithBackend(firebaseUser);
    }
    return null;
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        loading,
        registerWithEmail,
        loginWithEmail,
        loginWithGoogle,
        resetPassword,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

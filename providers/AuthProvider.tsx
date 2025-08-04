import React, { useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile, updatePassword as firebaseUpdatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser } from 'firebase/auth';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '@/config/firebase';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SubscriptionTier } from '@/constants/subscription';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  subscription: SubscriptionTier;
  contentCount: number;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updatePassword?: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount?: () => Promise<void>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load cached profile immediately on app start
    const loadCachedProfile = async () => {
      try {
        const cached = await AsyncStorage.getItem('userProfile');
        if (cached) {
          setUserProfile(JSON.parse(cached));
        }
      } catch (error) {
        console.log('Error loading cached profile:', error);
      }
    };
    
    loadCachedProfile();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      
      if (firebaseUser) {
        // Only fetch from Firestore if we don't have cached data or if it's stale
        const cached = await AsyncStorage.getItem('userProfile');
        const cachedProfile = cached ? JSON.parse(cached) : null;
        
        // Check if cached profile is recent (less than 10 minutes old)
        const isRecentCache = cachedProfile && 
          cachedProfile.uid === firebaseUser.uid &&
          cachedProfile._cacheTime &&
          (Date.now() - cachedProfile._cacheTime) < 10 * 60 * 1000;

        if (!isRecentCache) {
          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            if (userDoc.exists()) {
              const profileData = { 
                ...userDoc.data() as UserProfile,
                _cacheTime: Date.now()
              };
              setUserProfile(profileData);
              // Cache user profile with timestamp
              await AsyncStorage.setItem('userProfile', JSON.stringify(profileData));
            }
          } catch (error) {
            console.log('Error fetching fresh profile, using cached:', error);
            // Use cached profile if fetch fails
            if (cachedProfile && cachedProfile.uid === firebaseUser.uid) {
              setUserProfile(cachedProfile);
            }
          }
        }
      } else {
        setUserProfile(null);
        await AsyncStorage.removeItem('userProfile');
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name
      await updateProfile(newUser, { displayName });
      
      // Create user profile in Firestore
      const userProfile: UserProfile = {
        uid: newUser.uid,
        email: newUser.email!,
        displayName,
        photoURL: newUser.photoURL || undefined,
        createdAt: new Date(),
        subscription: 'free',
        contentCount: 0
      };
      
      await setDoc(doc(db, 'users', newUser.uid), userProfile);
      setUserProfile(userProfile);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !userProfile) return;
    
    try {
      const updatedProfile = { ...userProfile, ...updates };
      await setDoc(doc(db, 'users', user.uid), updatedProfile, { merge: true });
      setUserProfile(updatedProfile);
      await AsyncStorage.setItem('userProfile', JSON.stringify(updatedProfile));
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!user || !user.email) {
      throw new Error('No authenticated user found');
    }

    try {
      // Re-authenticate user before updating password
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      // Update password
      await firebaseUpdatePassword(user, newPassword);
    } catch (error: any) {
      if (error.code === 'auth/wrong-password') {
        throw new Error('Current password is incorrect');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('New password is too weak');
      } else {
        throw new Error(error.message || 'Failed to update password');
      }
    }
  };

  const deleteAccount = async () => {
    if (!user) {
      throw new Error('No authenticated user found');
    }

    try {
      // Delete user profile from Firestore
      await deleteDoc(doc(db, 'users', user.uid));
      
      // Delete user account
      await deleteUser(user);
      
      // Clear local storage
      await AsyncStorage.removeItem('userProfile');
      
      setUser(null);
      setUserProfile(null);
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        throw new Error('Please sign in again before deleting your account');
      } else {
        throw new Error(error.message || 'Failed to delete account');
      }
    }
  };

  return {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    logout,
    updateUserProfile,
    updatePassword,
    deleteAccount
  };
});
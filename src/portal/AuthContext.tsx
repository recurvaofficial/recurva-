import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  type User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  confirmPasswordReset as firebaseConfirmReset,
  onAuthStateChanged,
  getMultiFactorResolver,
  type MultiFactorResolver,
  TotpMultiFactorGenerator,
  TotpSecret,
  multiFactor,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { UserProfile } from './types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  claims: Record<string, any>;
  isAdmin: boolean;
  isClient: boolean;
  hasMfa: boolean;
  loading: boolean;
  error: string | null;
  mfaResolver: MultiFactorResolver | null;
  signIn: (email: string, pass: string) => Promise<{ mfaRequired?: boolean }>;
  resolveTotpMfa: (code: string) => Promise<void>;
  cancelMfa: () => void;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  confirmPasswordReset: (code: string, newPass: string) => Promise<void>;
  enrollAdminTotp: () => Promise<{ secret: TotpSecret; qrCodeUrl: string }>;
  verifyAndEnrollTotp: (secret: TotpSecret, code: string) => Promise<void>;
  refreshClaims: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const usePortalAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('usePortalAuth must be used within an AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [claims, setClaims] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mfaResolver, setMfaResolver] = useState<MultiFactorResolver | null>(null);

  // Scoped cache key helper
  const getCacheKey = (uid: string) => `recurva_portal_cache_${uid}`;

  const clearUserCache = (uid?: string) => {
    if (uid) {
      localStorage.removeItem(getCacheKey(uid));
    } else {
      // Clear all portal cached items
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('recurva_portal_cache_')) {
          localStorage.removeItem(key);
        }
      });
    }
  };

  const loadUserProfile = async (currentUser: User) => {
    try {
      const tokenResult = await currentUser.getIdTokenResult(true);
      setClaims(tokenResult.claims);

      // Scoped cache check
      const cacheKey = getCacheKey(currentUser.uid);
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          setProfile(JSON.parse(cached));
        } catch {
          // Ignore cache parse error
        }
      }

      // Fetch fresh profile from Firestore
      const snap = await getDoc(doc(db, 'profiles', currentUser.uid));
      if (snap.exists()) {
        const prof = snap.data() as UserProfile;
        setProfile(prof);
        localStorage.setItem(cacheKey, JSON.stringify(prof));
      }
    } catch (err) {
      console.error('Failed to load profile/claims', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await loadUserProfile(currentUser);
      } else {
        setProfile(null);
        setClaims({});
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshClaims = async () => {
    if (auth.currentUser) {
      await auth.currentUser.getIdToken(true);
      await loadUserProfile(auth.currentUser);
    }
  };

  // Sign In with Generic Error Messages & MFA Handler
  const signIn = async (email: string, pass: string) => {
    setError(null);
    setMfaResolver(null);

    // Minimum 12-character password validation
    if (pass.length < 12) {
      setError('Invalid credentials or password requirements not met.');
      throw new Error('Invalid credentials');
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      await loadUserProfile(cred.user);
      return {};
    } catch (err: any) {
      // Catch Multi-Factor Authentication requirement
      if (err.code === 'auth/multi-factor-auth-required') {
        const resolver = getMultiFactorResolver(auth, err);
        setMfaResolver(resolver);
        return { mfaRequired: true };
      }

      // Always show generic error message to prevent account enumeration
      setError('Invalid email or password. Please try again.');
      throw new Error('Invalid credentials');
    }
  };

  // Resolve TOTP second factor
  const resolveTotpMfa = async (verificationCode: string) => {
    if (!mfaResolver) throw new Error('No MFA challenge active');
    setError(null);

    try {
      const totpHint = mfaResolver.hints.find(
        (hint) => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID
      );
      if (!totpHint) {
        throw new Error('TOTP MFA factor not found');
      }

      const assertion = TotpMultiFactorGenerator.assertionForSignIn(
        totpHint.uid,
        verificationCode.trim()
      );

      const userCred = await mfaResolver.resolveSignIn(assertion);
      setMfaResolver(null);
      await loadUserProfile(userCred.user);
    } catch (err: any) {
      setError('Invalid verification code. Please check your authenticator app.');
      throw err;
    }
  };

  const cancelMfa = () => {
    setMfaResolver(null);
    setError(null);
  };

  // Sign out and clear cache
  const signOut = async () => {
    const currentUid = user?.uid;
    await firebaseSignOut(auth);
    clearUserCache(currentUid);
    setUser(null);
    setProfile(null);
    setClaims({});
  };

  // Forgot password with generic response
  const sendPasswordReset = async (email: string) => {
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch {
      // Intentionally suppress error details to prevent email enumeration
    }
  };

  // Set new password (enforcing >= 12 chars)
  const confirmPasswordReset = async (oobCode: string, newPass: string) => {
    setError(null);
    if (newPass.length < 12) {
      const msg = 'Password must be at least 12 characters.';
      setError(msg);
      throw new Error(msg);
    }

    try {
      await firebaseConfirmReset(auth, oobCode, newPass);
    } catch (err: any) {
      setError('This reset or invite link is invalid or has expired.');
      throw err;
    }
  };

  // Admin TOTP MFA enrollment helper
  const enrollAdminTotp = async (): Promise<{ secret: TotpSecret; qrCodeUrl: string }> => {
    if (!auth.currentUser) throw new Error('Must be signed in to enroll MFA');
    const multiFactorUser = multiFactor(auth.currentUser);
    const session = await multiFactorUser.getSession();
    const secret = await TotpMultiFactorGenerator.generateSecret(session);
    const qrCodeUrl = secret.generateQrCodeUrl(
      auth.currentUser.email || 'Admin',
      'recurva Portal'
    );
    return { secret, qrCodeUrl };
  };

  const verifyAndEnrollTotp = async (secret: TotpSecret, code: string) => {
    if (!auth.currentUser) throw new Error('Must be signed in to enroll MFA');
    const multiFactorUser = multiFactor(auth.currentUser);
    const assertion = TotpMultiFactorGenerator.assertionForEnrollment(secret, code.trim());
    await multiFactorUser.enroll(assertion, 'Authenticator App');
    await refreshClaims();
  };

  const clearError = () => setError(null);

  const isAdmin = claims.admin === true;
  const isClient = claims.client === true;
  const hasMfa = claims.firebase?.sign_in_second_factor != null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        claims,
        isAdmin,
        isClient,
        hasMfa,
        loading,
        error,
        mfaResolver,
        signIn,
        resolveTotpMfa,
        cancelMfa,
        signOut,
        sendPasswordReset,
        confirmPasswordReset,
        enrollAdminTotp,
        verifyAndEnrollTotp,
        refreshClaims,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

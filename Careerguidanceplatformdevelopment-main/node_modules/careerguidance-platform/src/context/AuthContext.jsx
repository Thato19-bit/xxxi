import { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  updatePassword
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password, userData, role) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update display name
      await updateProfile(user, {
        displayName: userData.fullName || userData.name || userData.companyName || userData.institutionName
      });

      // Send verification email
      await sendEmailVerification(user);

      // Create user profile in Firestore
      const userDocRef = doc(db, 'users', user.uid);
      await setDoc(userDocRef, {
        uid: user.uid,
        email: email,
        role: role,
        createdAt: new Date().toISOString(),
        emailVerified: false,
        status: role === 'admin' ? 'approved' : 'pending',
        ...userData
      });

      return { success: true, message: 'Registration successful! Please check your email to verify your account.' };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: error.message };
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Attempting login for:', email);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('Firebase auth successful, user UID:', user.uid);

      // Get user profile
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      console.log('User document exists:', userDoc.exists());
      
      if (!userDoc.exists()) {
        console.error('User profile not found in Firestore for UID:', user.uid);
        await signOut(auth);
        return { 
          success: false, 
          message: 'User profile not found in database. Please contact administrator or register a new account.' 
        };
      }

      const profile = userDoc.data();
      console.log('User profile data:', profile);

      // Check if role is set
      if (!profile.role) {
        console.error('User role not set in profile:', profile);
        await signOut(auth);
        return { 
          success: false, 
          message: 'User role not assigned. Please contact administrator.' 
        };
      }

      // Special handling for admin accounts
      if (profile.role === 'admin') {
        console.log('Admin account detected, checking status:', profile.status);
        // Admin can login even without email verification
        // But check if status is set to approved
        if (profile.status && profile.status !== 'approved') {
          console.warn('Admin account status is not approved:', profile.status);
          await signOut(auth);
          return { 
            success: false, 
            message: 'Admin account is not approved. Please contact system administrator.' 
          };
        }
        console.log('Admin login successful!');
        return { success: true, message: 'Admin login successful!' };
      }

      // Check if email is verified (for non-admin users)
      if (!user.emailVerified) {
        await signOut(auth);
        return { 
          success: false, 
          message: 'Please verify your email before logging in. Check your inbox for the verification email.' 
        };
      }

      // Check if account is approved (for companies and institutes)
      if ((profile.role === 'company' || profile.role === 'institute') && profile.status !== 'approved') {
        await signOut(auth);
        return { 
          success: false, 
          message: 'Your account is pending approval by the administrator. You will be notified once approved.' 
        };
      }

      // Check if account is suspended (for ALL roles)
      if (profile.status === 'suspended') {
        await signOut(auth);
        return { 
          success: false, 
          message: 'Your account has been suspended. Please contact support.' 
        };
      }

      return { success: true, message: 'Login successful!' };
    } catch (error) {
      console.error('Login error:', error);
      
      // Provide more user-friendly error messages
      let errorMessage = error.message;
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed login attempts. Please try again later.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password. Please check your credentials.';
      }
      
      return { success: false, message: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, message: error.message };
    }
  };

  const resetPassword = async (email) => {
    try {
      console.log('Sending password reset email to:', email);
      await sendPasswordResetEmail(auth, email);
      return { 
        success: true, 
        message: 'Password reset email sent! Check your inbox.' 
      };
    } catch (error) {
      console.error('Password reset error:', error);
      
      let errorMessage = error.message;
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many requests. Please try again later.';
      }
      
      return { success: false, message: errorMessage };
    }
  };

  const changePassword = async (newPassword) => {
    try {
      if (!currentUser) {
        return { success: false, message: 'You must be logged in to change your password.' };
      }
      
      await updatePassword(currentUser, newPassword);
      return { 
        success: true, 
        message: 'Password updated successfully!' 
      };
    } catch (error) {
      console.error('Change password error:', error);
      
      let errorMessage = error.message;
      if (error.code === 'auth/requires-recent-login') {
        errorMessage = 'For security, please log out and log back in before changing your password.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please choose a stronger password.';
      }
      
      return { success: false, message: errorMessage };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Fetch user profile
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserProfile(userDoc.data());
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  const value = {
    currentUser,
    userProfile,
    signup,
    login,
    logout,
    resetPassword,
    changePassword,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

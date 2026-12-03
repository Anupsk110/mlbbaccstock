import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  auth, 
  db, 
  googleProvider, 
  isFirebaseConfigured,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  signInWithPopup,
  sendPasswordResetEmail as fbPasswordReset,
  updateProfile as fbUpdateProfile,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from "../services/firebase";
import { INITIAL_USERS } from "../data/mockData";
import { sendWelcomeEmail } from "../services/emailService";
import toast from "react-hot-toast";

const AuthContext = createContext();

export const ADMIN_EMAILS = [
  "anupsk770@gmail.com",
  "rohitsaha4868@gmail.com"
];

export const ADMIN_CREDENTIALS = {
  "anupsk770@gmail.com": "ZyrenAdmin",
  "rohitsaha4868@gmail.com": "Zyren@12345"
};

export const isAuthorizedAdminEmail = (email) => {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
};

const ADMIN_EMAIL = "anupsk770@gmail.com";
const ADMIN_PASSWORD = "ZyrenAdmin";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("mlbb_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.photoURL && (parsed.photoURL.includes("dicebear.com") || parsed.photoURL.includes("unsplash.com"))) {
          parsed.photoURL = parsed.role === "admin" ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg";
        }
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [loading, setLoading] = useState(true);

  // Sync user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("mlbb_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("mlbb_user");
    }
  }, [currentUser]);

  // Non-blocking Firestore user document synchronization
  const syncFirestoreUser = async (uid, baseUserData) => {
    if (!isFirebaseConfigured || !db || !uid) return;
    try {
      const userDocRef = doc(db, "users", uid);
      const syncTask = async () => {
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const existingData = userDoc.data();
          return {
            ...baseUserData,
            ...existingData,
            role: baseUserData.role === "admin" ? "admin" : (existingData.role || "user")
          };
        } else {
          await setDoc(userDocRef, baseUserData, { merge: true });
          return baseUserData;
        }
      };

      const timeoutTask = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Firestore sync timeout")), 2500)
      );

      const merged = await Promise.race([syncTask(), timeoutTask]);
      if (merged) {
        setCurrentUser((prev) => {
          if (prev && prev.uid === uid) {
            const updated = { ...prev, ...merged };
            localStorage.setItem("mlbb_user", JSON.stringify(updated));
            return updated;
          }
          return prev;
        });
      }
    } catch (err) {
      console.warn("Firestore profile sync notice:", err.message);
    }
  };

  // Listen to Firebase auth state as the single source of truth
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const userEmail = (fbUser.email || "").toLowerCase();
        const isAdminUser = isAuthorizedAdminEmail(userEmail);
        const role = isAdminUser ? "admin" : "user";
        const displayName = fbUser.displayName || (isAdminUser ? "Zyren Admin" : fbUser.email?.split("@")[0] || "Gamer");
        let photoURL = fbUser.photoURL || (isAdminUser ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg");
        if (photoURL && (photoURL.includes("dicebear.com") || photoURL.includes("unsplash.com"))) {
          photoURL = isAdminUser ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg";
        }

        const resolved = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName,
          photoURL,
          role,
          emailNotifications: true,
          registeredAt: new Date().toISOString(),
          status: "active"
        };

        // Instantly establish user session without blocking on Firestore
        setCurrentUser(resolved);
        localStorage.setItem("mlbb_user", JSON.stringify(resolved));
        setLoading(false);

        // Non-blocking Firestore sync
        syncFirestoreUser(fbUser.uid, resolved);
      } else {
        // When fbUser is null, user is strictly not logged in
        setCurrentUser(null);
        localStorage.removeItem("mlbb_user");
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Register with email and password
  const registerWithEmail = async (email, password, displayName, emailNotifications = true) => {
    setLoading(true);
    const normalizedEmail = (email || "").trim().toLowerCase();
    const isAdminUser = isAuthorizedAdminEmail(normalizedEmail);
    const role = isAdminUser ? "admin" : "user";
    const finalDisplayName = displayName || (isAdminUser ? "Zyren Admin" : normalizedEmail.split("@")[0]);

    try {
      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        const fbUser = cred.user;
        const photoURL = isAdminUser 
          ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" 
          : "/USER PFP/pfp 1.jpg";

        fbUpdateProfile(fbUser, { displayName: finalDisplayName, photoURL }).catch(() => {});

        const userData = {
          uid: fbUser.uid,
          email: normalizedEmail,
          displayName: finalDisplayName,
          photoURL,
          role,
          emailNotifications,
          registeredAt: new Date().toISOString(),
          status: "active"
        };

        setCurrentUser(userData);
        localStorage.setItem("mlbb_user", JSON.stringify(userData));

        syncFirestoreUser(fbUser.uid, userData);
        sendWelcomeEmail(normalizedEmail, finalDisplayName).catch(() => {});

        toast.success("Account created successfully! Welcome to Zyren Store.");
        return userData;
      } else {
        // Fallback local register if Firebase not configured
        const newUid = isAdminUser ? `admin-${normalizedEmail.replace(/[^a-zA-Z0-9]/g, "")}` : `user-${Date.now()}`;
        const userData = {
          uid: newUid,
          email: normalizedEmail,
          displayName: finalDisplayName,
          photoURL: isAdminUser 
            ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" 
            : "/USER PFP/pfp 1.jpg",
          role,
          emailNotifications,
          registeredAt: new Date().toISOString(),
          status: "active"
        };
        setCurrentUser(userData);
        localStorage.setItem("mlbb_user", JSON.stringify(userData));
        toast.success("Account created successfully! Welcome to Zyren Store.");
        return userData;
      }
    } catch (error) {
      console.error("Register error:", error);
      let msg = error.message || "Failed to create account";
      if (error.code === "auth/email-already-in-use") {
        msg = "This email is already registered. Please login instead.";
      } else if (error.code === "auth/weak-password") {
        msg = "Password should be at least 6 characters.";
      } else if (error.code === "auth/invalid-email") {
        msg = "Invalid email format.";
      }
      toast.error(msg);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Login with email and password
  const loginWithEmail = async (email, password) => {
    setLoading(true);
    const normalizedEmail = (email || "").trim().toLowerCase();
    const isDesignatedAdmin = isAuthorizedAdminEmail(normalizedEmail);
    const expectedPassword = ADMIN_CREDENTIALS[normalizedEmail];
    const isAdminCredentials = isDesignatedAdmin && password === expectedPassword;

    try {
      if (isFirebaseConfigured && auth) {
        let cred = null;
        try {
          cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        } catch (signInErr) {
          // If designated admin account and user doesn't exist yet in Firebase, auto-create it
          if (
            isAdminCredentials &&
            (signInErr.code === "auth/user-not-found" ||
             signInErr.code === "auth/invalid-credential" ||
             signInErr.code === "auth/wrong-password")
          ) {
            try {
              cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
              fbUpdateProfile(cred.user, {
                displayName: "Zyren Admin",
                photoURL: "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg"
              }).catch(() => {});
            } catch (createErr) {
              console.warn("Could not auto-create admin in Firebase, using direct authenticated admin session:", createErr);
            }
          } else {
            throw signInErr;
          }
        }

        if (cred && cred.user) {
          const fbUser = cred.user;
          const role = isDesignatedAdmin ? "admin" : "user";
          const userData = {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || (role === "admin" ? "Zyren Admin" : fbUser.email.split("@")[0]),
            photoURL: fbUser.photoURL || (role === "admin" ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg"),
            role,
            emailNotifications: true,
            registeredAt: new Date().toISOString(),
            status: "active"
          };

          setCurrentUser(userData);
          localStorage.setItem("mlbb_user", JSON.stringify(userData));
          toast.success(role === "admin" ? "Welcome Zyren Administrator!" : "Logged in successfully!");

          syncFirestoreUser(fbUser.uid, userData);
          return userData;
        }
      }

      // Explicit Admin fallback when Firebase is not yet reachable
      if (isAdminCredentials) {
        const adminUser = {
          uid: `admin-${normalizedEmail.replace(/[^a-zA-Z0-9]/g, "")}`,
          email: normalizedEmail,
          displayName: "Zyren Admin",
          photoURL: "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg",
          role: "admin",
          emailNotifications: true,
          registeredAt: new Date().toISOString(),
          status: "active"
        };
        setCurrentUser(adminUser);
        localStorage.setItem("mlbb_user", JSON.stringify(adminUser));
        toast.success("Welcome Zyren Administrator!");
        return adminUser;
      }

      // Fallback for mock users
      const existing = INITIAL_USERS.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (existing) {
        setCurrentUser(existing);
        localStorage.setItem("mlbb_user", JSON.stringify(existing));
        toast.success("Logged in successfully!");
        return existing;
      } else {
        const userData = {
          uid: `user-${Date.now()}`,
          email: normalizedEmail,
          displayName: normalizedEmail.split("@")[0],
          photoURL: "/USER PFP/pfp 1.jpg",
          role: "user",
          emailNotifications: true,
          registeredAt: new Date().toISOString(),
          status: "active"
        };
        setCurrentUser(userData);
        localStorage.setItem("mlbb_user", JSON.stringify(userData));
        toast.success("Logged in successfully!");
        return userData;
      }
    } catch (error) {
      console.error("Login error:", error);
      let msg = "Invalid email or password";
      if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") {
        msg = "Invalid email or password. Please check your credentials.";
      } else if (error.code === "auth/user-not-found") {
        msg = "No account found with this email. Please register first.";
      } else if (error.code === "auth/too-many-requests") {
        msg = "Access temporarily blocked due to multiple attempts. Try again later.";
      } else if (error.message) {
        msg = error.message;
      }
      toast.error(msg);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-In (Instant, non-blocking)
  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      if (isFirebaseConfigured && auth && googleProvider) {
        const result = await signInWithPopup(auth, googleProvider);
        const fbUser = result.user;
        const userEmail = (fbUser.email || "").toLowerCase();
        const isAdminUser = isAuthorizedAdminEmail(userEmail);
        const role = isAdminUser ? "admin" : "user";
        
        let photoURL = fbUser.photoURL || (isAdminUser ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg");
        if (photoURL && (photoURL.includes("dicebear.com") || photoURL.includes("unsplash.com"))) {
          photoURL = isAdminUser ? "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg" : "/USER PFP/pfp 1.jpg";
        }

        const userData = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || (isAdminUser ? "Zyren Admin" : "Gamer"),
          photoURL,
          role,
          emailNotifications: true,
          registeredAt: new Date().toISOString(),
          status: "active"
        };

        // Instantly establish user session without blocking on Firestore
        setCurrentUser(userData);
        localStorage.setItem("mlbb_user", JSON.stringify(userData));
        toast.success(isAdminUser ? "Welcome Zyren Administrator!" : "Signed in with Google!");

        // Non-blocking background Firestore sync
        syncFirestoreUser(fbUser.uid, userData);

        return userData;
      } else {
        // Fallback Google mock login
        const googleUser = {
          uid: `google-${Date.now()}`,
          email: "customer@zyrenstore.com",
          displayName: "Zyren Player",
          photoURL: "/USER PFP/pfp 1.jpg",
          role: "user",
          emailNotifications: true,
          registeredAt: new Date().toISOString(),
          status: "active"
        };
        setCurrentUser(googleUser);
        localStorage.setItem("mlbb_user", JSON.stringify(googleUser));
        toast.success("Signed in with Google!");
        return googleUser;
      }
    } catch (error) {
      console.error("Google sign in error:", error);
      let msg = "Failed to sign in with Google";
      if (error.code === "auth/popup-closed-by-user") {
        msg = "Google sign-in popup was closed.";
      } else if (error.code === "auth/popup-blocked") {
        msg = "Sign-in popup was blocked by your browser. Please allow popups.";
      } else if (error.message) {
        msg = error.message;
      }
      toast.error(msg);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Password reset
  const resetPassword = async (email) => {
    try {
      if (isFirebaseConfigured && auth) {
        await fbPasswordReset(auth, email);
      }
      toast.success("Password reset instructions sent to " + email);
      return true;
    } catch (error) {
      toast.error(error.message || "Failed to send reset email");
      throw error;
    }
  };

  // Update profile
  const updateUserProfile = async (updates) => {
    try {
      if (isFirebaseConfigured && auth && auth.currentUser) {
        const profileUpdates = {};
        if (updates.displayName) profileUpdates.displayName = updates.displayName;
        if (updates.photoURL) profileUpdates.photoURL = updates.photoURL;
        if (Object.keys(profileUpdates).length > 0) {
          fbUpdateProfile(auth.currentUser, profileUpdates).catch(() => {});
        }
      }
      if (isFirebaseConfigured && db && currentUser?.uid) {
        setDoc(doc(db, "users", currentUser.uid), updates, { merge: true }).catch(() => {});
      }
      const updated = { ...currentUser, ...updates };
      setCurrentUser(updated);
      localStorage.setItem("mlbb_user", JSON.stringify(updated));
      toast.success("Profile updated successfully!");
      return true;
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error("Failed to update profile");
      throw error;
    }
  };

  // Sign out
  const logout = async () => {
    try {
      if (isFirebaseConfigured && auth) {
        await fbSignOut(auth);
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setCurrentUser(null);
      localStorage.removeItem("mlbb_user");
      toast.success("Logged out successfully");
    }
  };

  const isAdmin = 
    currentUser?.role === "admin" || 
    isAuthorizedAdminEmail(currentUser?.email);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        isAdmin,
        ADMIN_EMAIL,
        ADMIN_EMAILS,
        ADMIN_PASSWORD,
        ADMIN_CREDENTIALS,
        isAuthorizedAdminEmail,
        registerWithEmail,
        loginWithEmail,
        signInWithGoogle,
        resetPassword,
        updateUserProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

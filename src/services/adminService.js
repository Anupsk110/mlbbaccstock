// Firebase Firestore Admin & Analytics Service for Zyren Store
import {
  db,
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from "./firebase";

const NOTES_COLLECTION = "admin_notes";
const ACCOUNTS_COLLECTION = "accounts";

/**
 * Filter object to allowed fields for admin notes
 */
function sanitizeNoteData(raw) {
  const allowed = [
    "id",
    "title",
    "content",
    "category",
    "color",
    "isPinned",
    "isCompleted",
    "createdAt",
    "updatedAt"
  ];

  const clean = {};
  for (const key of allowed) {
    if (raw[key] !== undefined) {
      clean[key] = raw[key];
    }
  }
  return clean;
}

/**
 * Subscribe to real-time Admin Notes stream
 */
export function subscribeToAdminNotes(onNotesUpdated, onError) {
  if (!db) {
    if (onError) onError(new Error("Firestore database not initialized"));
    return () => {};
  }

  try {
    const colRef = collection(db, NOTES_COLLECTION);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items = [];
        snapshot.forEach((docSnap) => {
          items.push({
            id: docSnap.id,
            ...docSnap.data()
          });
        });

        // Sort: pinned first, then incomplete first, then newest
        items.sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        onNotesUpdated(items);
      },
      (err) => {
        console.warn("Admin notes onSnapshot notice:", err.message);
        if (onError) onError(err);
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn("Failed to subscribe to admin notes:", err.message);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Save / Update an Admin Note in Firestore
 */
export async function saveAdminNoteToFirestore(noteData) {
  if (!db || !noteData.id) return noteData;
  try {
    const clean = sanitizeNoteData(noteData);
    const noteRef = doc(db, NOTES_COLLECTION, noteData.id);
    await setDoc(noteRef, clean, { merge: true });
    return clean;
  } catch (err) {
    console.warn("Firestore save note notice:", err.message);
    return noteData;
  }
}

/**
 * Delete an Admin Note from Firestore
 */
export async function deleteAdminNoteFromFirestore(noteId) {
  if (!db || !noteId) return;
  try {
    const noteRef = doc(db, NOTES_COLLECTION, noteId);
    await deleteDoc(noteRef);
  } catch (err) {
    console.warn("Firestore delete note notice:", err.message);
  }
}

/**
 * Filter object to allowed fields for accounts per firestore.rules
 */
function sanitizeAccountData(raw) {
  const allowed = [
    "id",
    "title",
    "category",
    "highestRank",
    "currentRank",
    "level",
    "totalSkins",
    "totalHeroes",
    "priceINR",
    "priceUSD",
    "status",
    "featured",
    "mainImage",
    "galleryImages",
    "description",
    "winRate",
    "matches",
    "emblemLevel",
    "legendSkins",
    "collectorSkins",
    "aspirantsSkins",
    "server",
    "collectorLevel",
    "costPriceINR",
    "soldAt",
    "createdAt",
    "updatedAt"
  ];

  const clean = {};
  for (const key of allowed) {
    if (raw[key] !== undefined && raw[key] !== null) {
      clean[key] = raw[key];
    }
  }

  // Ensure mandatory fields have valid fallback types
  if (clean.priceINR !== undefined) clean.priceINR = Number(clean.priceINR) || 0;
  if (clean.priceUSD !== undefined) clean.priceUSD = Number(clean.priceUSD) || 0;
  if (clean.costPriceINR !== undefined) clean.costPriceINR = Number(clean.costPriceINR) || 0;
  if (clean.level !== undefined) clean.level = Number(clean.level) || 0;
  if (clean.totalSkins !== undefined) clean.totalSkins = Number(clean.totalSkins) || 0;
  if (clean.totalHeroes !== undefined) clean.totalHeroes = Number(clean.totalHeroes) || 0;
  if (clean.legendSkins !== undefined) clean.legendSkins = Number(clean.legendSkins) || 0;
  if (clean.collectorSkins !== undefined) clean.collectorSkins = Number(clean.collectorSkins) || 0;
  if (clean.aspirantsSkins !== undefined) clean.aspirantsSkins = Number(clean.aspirantsSkins) || 0;
  if (clean.status === undefined) clean.status = "available";

  return clean;
}

/**
 * Central Cloud Accounts Service
 * Powered by backend API + Cloudinary CDN raw storage for multi-device sync
 */
const CLOUDINARY_CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "ls56wlxg").trim();
const CLOUD_ACCOUNTS_CDN_URL = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/raw/upload/zyren_store/data/accounts.json`;

async function callAccountsApi(endpointPath, options = {}) {
  const candidates = [
    `/api${endpointPath}`,
    endpointPath,
    !import.meta.env.PROD ? `http://localhost:5001/api${endpointPath}` : null,
    !import.meta.env.PROD ? `http://localhost:5000/api${endpointPath}` : null,
  ].filter(Boolean);

  let lastErr = null;
  for (const url of candidates) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error("Failed to reach accounts API");
}

/**
 * Fetch accounts from central Cloudinary CDN / backend
 */
export async function fetchAccountsFromCentralStore() {
  // Strategy 1: Backend API
  try {
    const res = await callAccountsApi("/accounts");
    if (res && res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    // console.warn("Backend accounts API notice:", err.message);
  }

  // Strategy 2: Direct Cloudinary CDN Raw JSON
  try {
    const directRes = await fetch(`${CLOUD_ACCOUNTS_CDN_URL}?t=${Date.now()}`, {
      headers: { "Cache-Control": "no-cache" }
    });
    if (directRes.ok) {
      const data = await directRes.json();
      if (Array.isArray(data)) return data;
    }
  } catch (err) {
    // console.warn("Direct CDN accounts notice:", err.message);
  }

  return null;
}

/**
 * Save an account to central cloud store
 */
export async function saveAccountToCentralStore(accountData) {
  try {
    const res = await callAccountsApi("/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(accountData),
    });
    if (res && res.ok) {
      const data = await res.json();
      return data.accounts || null;
    }
  } catch (err) {
    console.warn("Save account to cloud store error:", err.message);
  }
  return null;
}

/**
 * Delete an account from central cloud store
 */
export async function deleteAccountFromCentralStore(accountId) {
  try {
    const res = await callAccountsApi(`/accounts/${accountId}`, {
      method: "DELETE",
    });
    if (res && res.ok) {
      const data = await res.json();
      return data.accounts || null;
    }
  } catch (err) {
    console.warn("Delete account from cloud store error:", err.message);
  }
  return null;
}

/**
 * Batch upload / sync accounts to central cloud store
 */
export async function batchSyncAccountsToCentralStore(accountsList) {
  if (!Array.isArray(accountsList) || accountsList.length === 0) return null;
  try {
    const res = await callAccountsApi("/accounts/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accounts: accountsList }),
    });
    if (res && res.ok) {
      const data = await res.json();
      return data.accounts || null;
    }
  } catch (err) {
    console.warn("Batch sync accounts to cloud store error:", err.message);
  }
  return null;
}

/**
 * Save an Account to Firestore
 */
export async function saveAccountToFirestore(accountData) {
  if (!db || !accountData.id) return accountData;
  try {
    const clean = sanitizeAccountData(accountData);
    const accountRef = doc(db, ACCOUNTS_COLLECTION, accountData.id);
    await setDoc(accountRef, clean, { merge: true });
    return clean;
  } catch (err) {
    console.warn("Firestore save account notice:", err.message);
    return accountData;
  }
}

/**
 * Delete an Account from Firestore
 */
export async function deleteAccountFromFirestore(accountId) {
  if (!db || !accountId) return;
  try {
    const accountRef = doc(db, ACCOUNTS_COLLECTION, accountId);
    await deleteDoc(accountRef);
  } catch (err) {
    console.warn("Firestore delete account notice:", err.message);
  }
}

/**
 * Subscribe to real-time Accounts stream from Firestore
 */
export function subscribeToFirestoreAccounts(onAccountsUpdated, onError) {
  if (!db) return () => {};
  try {
    const colRef = collection(db, ACCOUNTS_COLLECTION);
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items = [];
        snapshot.forEach((docSnap) => {
          items.push({
            id: docSnap.id,
            ...docSnap.data()
          });
        });
        if (items.length > 0) {
          items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
          onAccountsUpdated(items);
        }
      },
      (err) => {
        console.warn("Accounts onSnapshot notice:", err.message);
        if (onError) onError(err);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn("Failed to subscribe to accounts:", err.message);
    if (onError) onError(err);
    return () => {};
  }
}

const SETTINGS_COLLECTION = "settings";
const SETTINGS_DOC_ID = "general";

function sanitizeSettingsData(raw) {
  const allowed = [
    "websiteName",
    "tagline",
    "whatsappNumber",
    "whatsappPrefillBuy",
    "whatsappPrefillSell",
    "contactEmail",
    "currency",
    "inrToUsdRate",
    "discordUrl",
    "youtubeUrl",
    "instagramUrl",
    "twitterUrl",
    "heroBadge",
    "heroHeading",
    "heroSubheading",
    "emailNotificationsEnabled",
    "giveawayEnabled",
    "giveawayImage",
    "giveawayButtonText",
    "giveawayLinkUrl",
    "giveawayTitle",
    "createdAt",
    "updatedAt"
  ];

  const clean = {};
  for (const key of allowed) {
    if (raw[key] !== undefined && raw[key] !== null) {
      clean[key] = raw[key];
    }
  }
  if (clean.inrToUsdRate !== undefined) clean.inrToUsdRate = Number(clean.inrToUsdRate) || 0.012;
  if (clean.giveawayEnabled !== undefined) clean.giveawayEnabled = Boolean(clean.giveawayEnabled);
  return clean;
}

/**
 * Save Website Settings to Firestore
 */
export async function saveSettingsToFirestore(settingsData) {
  if (!db) return settingsData;
  try {
    const clean = sanitizeSettingsData({
      ...settingsData,
      updatedAt: new Date().toISOString()
    });
    const settingsRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    await setDoc(settingsRef, clean, { merge: true });
    return clean;
  } catch (err) {
    console.warn("Firestore save settings notice:", err.message);
    return settingsData;
  }
}

/**
 * Subscribe to real-time Settings stream from Firestore
 */
export function subscribeToSettings(onSettingsUpdated, onError) {
  if (!db) return () => {};
  try {
    const settingsRef = doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID);
    const unsubscribe = onSnapshot(
      settingsRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onSettingsUpdated(docSnap.data());
        }
      },
      (err) => {
        console.warn("Settings onSnapshot notice:", err.message);
        if (onError) onError(err);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn("Failed to subscribe to settings:", err.message);
    if (onError) onError(err);
    return () => {};
  }
}

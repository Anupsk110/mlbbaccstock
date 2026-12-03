import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  INITIAL_ACCOUNTS, 
  INITIAL_BANNERS, 
  INITIAL_CATEGORIES, 
  INITIAL_POSTS, 
  INITIAL_RECEIPTS, 
  INITIAL_SETTINGS,
  INITIAL_USERS 
} from "../data/mockData";
import { sendNewListingEmail, sendReceiptEmail } from "../services/emailService";
import { getReceiptPDFBase64 } from "../services/receiptService";
import { 
  subscribeToCommunityPosts, 
  createFirestorePost, 
  upvoteFirestorePost, 
  addFirestoreComment, 
  deleteFirestorePost, 
  togglePinFirestorePost 
} from "../services/communityService";
import {
  saveAccountToFirestore,
  deleteAccountFromFirestore,
  subscribeToFirestoreAccounts,
  saveSettingsToFirestore,
  subscribeToSettings,
  fetchAccountsFromCentralStore,
  saveAccountToCentralStore,
  deleteAccountFromCentralStore,
  batchSyncAccountsToCentralStore
} from "../services/adminService";
import { uploadImageToCloudinary } from "../services/cloudinary";
import toast from "react-hot-toast";

const DataContext = createContext();

export function DataProvider({ children }) {
  // Settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("mlbb_settings");
    if (!saved) return INITIAL_SETTINGS;
    try {
      const parsed = JSON.parse(saved);
      const legacyNumbers = ["+919876543210", "+919315723171", "919876543210", "919315723171"];
      const isLegacyNum = !parsed.whatsappNumber || legacyNumbers.includes((parsed.whatsappNumber || "").replace(/[\s+]/g, ""));
      const isLegacyEmail = !parsed.contactEmail || parsed.contactEmail.includes("support@zyrenstore.com") || parsed.contactEmail.includes("mlbbhaven");
      const isLegacyInsta = !parsed.instagramUrl || parsed.instagramUrl.includes("instagram.com/zyrenstore") || parsed.instagramUrl === "https://instagram.com" || parsed.instagramUrl.includes("psln=");
      const isLegacyPrefill = !parsed.whatsappPrefillBuy || !parsed.whatsappPrefillBuy.includes("{image}");

      const updated = {
        ...INITIAL_SETTINGS,
        ...parsed,
        whatsappNumber: isLegacyNum ? "+91 7005322423" : parsed.whatsappNumber,
        contactEmail: isLegacyEmail ? "Zyrenstoremlbb@gmail.com" : parsed.contactEmail,
        instagramUrl: isLegacyInsta ? "https://www.instagram.com/zyren_official_store/" : parsed.instagramUrl,
        whatsappPrefillBuy: isLegacyPrefill ? INITIAL_SETTINGS.whatsappPrefillBuy : parsed.whatsappPrefillBuy,
        giveawayEnabled: parsed.giveawayEnabled !== undefined ? parsed.giveawayEnabled : INITIAL_SETTINGS.giveawayEnabled,
        giveawayTitle: parsed.giveawayTitle || INITIAL_SETTINGS.giveawayTitle,
        giveawayImage: parsed.giveawayImage || INITIAL_SETTINGS.giveawayImage,
        giveawayButtonText: parsed.giveawayButtonText || INITIAL_SETTINGS.giveawayButtonText,
        giveawayLinkUrl: parsed.giveawayLinkUrl || INITIAL_SETTINGS.giveawayLinkUrl,
      };
      localStorage.setItem("mlbb_settings", JSON.stringify(updated));
      return updated;
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  // Accounts
  const [accounts, setAccounts] = useState(() => {
    const DEMO_ACCOUNT_IDS = new Set([
      "acc-101", "acc-102", "acc-103", "acc-104", "acc-105", "acc-106", "acc-107"
    ]);
    const saved = localStorage.getItem("mlbb_accounts");
    if (!saved) return INITIAL_ACCOUNTS;
    try {
      const parsed = JSON.parse(saved);
      // Filter out all demo mock accounts so user has a 100% clean slate
      const cleaned = parsed.filter(
        (acc) =>
          !DEMO_ACCOUNT_IDS.has(acc.id) &&
          !(acc.mainImage && acc.mainImage.includes("unsplash.com"))
      );
      localStorage.setItem("mlbb_accounts", JSON.stringify(cleaned));
      return cleaned;
    } catch {
      return INITIAL_ACCOUNTS;
    }
  });

  // Categories
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem("mlbb_categories");
    if (!saved) return INITIAL_CATEGORIES;
    try {
      const parsed = JSON.parse(saved);
      return Array.from(new Set([...INITIAL_CATEGORIES, ...parsed]));
    } catch {
      return INITIAL_CATEGORIES;
    }
  });

  // Banners
  const [banners, setBanners] = useState(() => {
    const saved = localStorage.getItem("mlbb_banners");
    if (!saved) return INITIAL_BANNERS;
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((b) => {
        if (b.id === "banner-2" || b.order === 2) {
          return {
            ...b,
            image: "/banners/hirara second banner.png",
            badge: "🔥 Verified Collector Accounts",
            title: "Browse High-Tier MLBB Collections",
            subtitle: "Explore rare limited-edition anime crossovers, Aspirants, Legends, and Mythical Glory smurfs.",
            ctaPrimaryText: "Explore Accounts",
            ctaPrimaryLink: "/accounts"
          };
        }
        if (b.id === "banner-1" || b.order === 1) {
          return {
            ...b,
            badge: "✨ Welcome to Zyren Store",
            ctaPrimaryLink: "/accounts"
          };
        }
        if (b.image && b.image.includes("unsplash.com")) {
          return { ...b, image: "/banners/Moonlit Kagura in the Misty Garden.png" };
        }
        return b;
      });
    } catch {
      return INITIAL_BANNERS;
    }
  });

  // Community Posts
  const [posts, setPosts] = useState(() => {
    const DEMO_POST_IDS = new Set(["post-1", "post-2", "post-3"]);
    const saved = localStorage.getItem("mlbb_posts");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Filter out all fake demo community posts
        const cleaned = parsed.filter((p) => !DEMO_POST_IDS.has(p.id));
        localStorage.setItem("mlbb_posts", JSON.stringify(cleaned));
        return cleaned;
      } catch (e) {
        return INITIAL_POSTS;
      }
    }
    return INITIAL_POSTS;
  });

  // Receipts
  const [receipts, setReceipts] = useState(() => {
    const DEMO_RECEIPT_IDS = new Set(["rec-1001"]);
    const saved = localStorage.getItem("mlbb_receipts");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const cleaned = parsed.filter((r) => !DEMO_RECEIPT_IDS.has(r.id) && r.accountId !== "acc-107");
        localStorage.setItem("mlbb_receipts", JSON.stringify(cleaned));
        return cleaned;
      } catch {
        return INITIAL_RECEIPTS;
      }
    }
    return INITIAL_RECEIPTS;
  });

  // Users list (for Admin User Management)
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("mlbb_users_list");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const cleaned = parsed.filter((u) => u.uid !== "user-01" && !u.email?.includes("gamer.pro"));
        localStorage.setItem("mlbb_users_list", JSON.stringify(cleaned));
        return cleaned;
      } catch {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  // Save to localStorage whenever states change
  useEffect(() => {
    localStorage.setItem("mlbb_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("mlbb_accounts", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem("mlbb_categories", JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem("mlbb_banners", JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem("mlbb_posts", JSON.stringify(posts));
  }, [posts]);

  // Real-time synchronization of Community Posts with Firebase Firestore
  useEffect(() => {
    const unsubscribe = subscribeToCommunityPosts((remotePosts) => {
      if (remotePosts && remotePosts.length > 0) {
        setPosts((currentPosts) => {
          // Preserve local upvote state if needed
          return remotePosts.map((rp) => {
            const local = (currentPosts || []).find((lp) => lp.id === rp.id);
            return {
              ...rp,
              userHasUpvoted: local ? local.userHasUpvoted : Boolean(rp.userHasUpvoted),
            };
          });
        });
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  // Real-time synchronization of Website Settings with Firebase Firestore
  useEffect(() => {
    const unsubscribe = subscribeToSettings((remoteSettings) => {
      if (remoteSettings && Object.keys(remoteSettings).length > 0) {
        setSettings((prev) => ({
          ...prev,
          ...remoteSettings
        }));
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  // Real-time synchronization of Accounts with Firebase Firestore
  useEffect(() => {
    const unsubscribe = subscribeToFirestoreAccounts((remoteAccounts) => {
      if (remoteAccounts && remoteAccounts.length > 0) {
        setAccounts(remoteAccounts);
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  // Multi-device Central Cloud Sync for Accounts (Across all devices)
  useEffect(() => {
    let isMounted = true;

    async function syncAccounts() {
      try {
        const cloudAccounts = await fetchAccountsFromCentralStore();
        if (isMounted && Array.isArray(cloudAccounts) && cloudAccounts.length > 0) {
          setAccounts((currentLocal) => {
            const map = new Map();
            for (const c of cloudAccounts) {
              if (c && c.id) map.set(c.id, c);
            }
            // Keep any local account not yet in cloud
            for (const l of currentLocal) {
              if (l && l.id && !map.has(l.id)) {
                map.set(l.id, l);
              }
            }
            const merged = Array.from(map.values()).sort(
              (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );
            localStorage.setItem("mlbb_accounts", JSON.stringify(merged));
            return merged;
          });
        }
      } catch (err) {
        console.warn("Accounts cloud sync notice:", err.message);
      }
    }

    // Run initial sync immediately
    syncAccounts();

    // Auto-migrate any accounts that have base64 images in localStorage
    async function autoMigrateLocalBase64Images() {
      const saved = localStorage.getItem("mlbb_accounts");
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed) || parsed.length === 0) return;

        let hasChanges = false;
        const updated = await Promise.all(
          parsed.map(async (acc) => {
            let mod = { ...acc };
            if (mod.mainImage && mod.mainImage.startsWith("data:image/")) {
              try {
                const res = await uploadImageToCloudinary(mod.mainImage, "accounts");
                if (res && res.url) {
                  mod.mainImage = res.url;
                  if (Array.isArray(mod.galleryImages)) {
                    mod.galleryImages = mod.galleryImages.map((g) =>
                      g.startsWith("data:image/") ? res.url : g
                    );
                  } else {
                    mod.galleryImages = [res.url];
                  }
                  hasChanges = true;
                }
              } catch (upErr) {
                console.warn("Auto-migrate image upload notice:", upErr.message);
              }
            }
            return mod;
          })
        );

        if (hasChanges && isMounted) {
          setAccounts(updated);
          localStorage.setItem("mlbb_accounts", JSON.stringify(updated));
          await batchSyncAccountsToCentralStore(updated);
        } else if (parsed.length > 0) {
          // Sync existing clean accounts to central store so other devices see them
          await batchSyncAccountsToCentralStore(parsed);
        }
      } catch (e) {
        console.warn("Migration notice:", e.message);
      }
    }

    autoMigrateLocalBase64Images();

    // Poll every 20 seconds for cross-device updates
    const interval = setInterval(syncAccounts, 20000);

    // Sync on window focus
    const handleFocus = () => syncAccounts();
    window.addEventListener("focus", handleFocus);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("mlbb_receipts", JSON.stringify(receipts));
  }, [receipts]);

  useEffect(() => {
    localStorage.setItem("mlbb_users_list", JSON.stringify(users));
  }, [users]);

  // Account Operations
  const addAccount = async (accountData) => {
    let finalMainImage = accountData.mainImage;
    let finalGallery = accountData.galleryImages || (finalMainImage ? [finalMainImage] : []);

    // Ensure image is uploaded to Cloudinary if it's a dataURL
    if (finalMainImage && finalMainImage.startsWith("data:image/")) {
      try {
        const uploadRes = await uploadImageToCloudinary(finalMainImage, "accounts");
        finalMainImage = uploadRes.url;
        finalGallery = [uploadRes.url];
      } catch (imgErr) {
        toast.error("Image upload to Cloudinary failed: " + imgErr.message);
        throw imgErr;
      }
    }

    const nowIso = new Date().toISOString();
    const newAccount = {
      ...accountData,
      mainImage: finalMainImage,
      galleryImages: finalGallery,
      id: accountData.id || `acc-${Date.now()}`,
      status: accountData.status || "available",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    setAccounts((prev) => [newAccount, ...prev.filter((a) => a.id !== newAccount.id)]);
    toast.success("Account listing published successfully!");

    // Persist to central cloud store (visible across all devices!)
    saveAccountToCentralStore(newAccount).catch((e) => console.warn("Cloud store save:", e));

    // Best-effort Firestore persist
    try {
      await saveAccountToFirestore(newAccount);
    } catch (e) {
      console.warn("Firestore save account:", e);
    }

    // Send email announcement to opted-in users
    if (settings.emailNotificationsEnabled) {
      const optedInUsers = users.filter((u) => u.emailNotifications);
      if (optedInUsers.length > 0) {
        try {
          await sendNewListingEmail(newAccount, optedInUsers.map((u) => u.email));
          toast.success(`Notification sent to ${optedInUsers.length} subscribers!`);
        } catch (err) {
          console.warn("Listing notification:", err);
        }
      }
    }
    return newAccount;
  };

  const updateAccount = (id, updates) => {
    const nowIso = new Date().toISOString();
    let updatedObj = null;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === id) {
          updatedObj = { ...acc, ...updates, updatedAt: nowIso };
          return updatedObj;
        }
        return acc;
      })
    );
    if (updatedObj) {
      saveAccountToCentralStore(updatedObj).catch((e) => console.warn("Cloud store update:", e));
      saveAccountToFirestore(updatedObj).catch((e) => console.warn("Firestore update account:", e));
    }
    toast.success("Account updated successfully!");
  };

  const deleteAccount = (id) => {
    setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    deleteAccountFromCentralStore(id).catch((e) => console.warn("Cloud store delete:", e));
    deleteAccountFromFirestore(id).catch((e) => console.warn("Firestore delete account:", e));
    toast.success("Account listing deleted.");
  };

  const markAccountAsSold = (id) => {
    const nowIso = new Date().toISOString();
    let soldObj = null;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === id) {
          soldObj = { ...acc, status: "sold", soldAt: nowIso, updatedAt: nowIso };
          return soldObj;
        }
        return acc;
      })
    );
    if (soldObj) {
      saveAccountToCentralStore(soldObj).catch((e) => console.warn("Cloud store mark sold:", e));
      saveAccountToFirestore(soldObj).catch((e) => console.warn("Firestore mark sold:", e));
    }
    toast.success("Account marked as SOLD.");
  };

  const restoreAccount = (id) => {
    const nowIso = new Date().toISOString();
    let restoredObj = null;
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === id) {
          restoredObj = { ...acc, status: "available", soldAt: null, updatedAt: nowIso };
          return restoredObj;
        }
        return acc;
      })
    );
    if (restoredObj) {
      saveAccountToCentralStore(restoredObj).catch((e) => console.warn("Cloud store restore:", e));
      saveAccountToFirestore(restoredObj).catch((e) => console.warn("Firestore restore account:", e));
    }
    toast.success("Account restored to AVAILABLE status.");
  };

  const toggleFeatured = (id) => {
    let toggledObj = null;
    const nowIso = new Date().toISOString();
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === id) {
          toggledObj = { ...acc, featured: !acc.featured, updatedAt: nowIso };
          return toggledObj;
        }
        return acc;
      })
    );
    if (toggledObj) {
      saveAccountToCentralStore(toggledObj).catch((e) => console.warn("Cloud store toggle featured:", e));
      saveAccountToFirestore(toggledObj).catch((e) => console.warn("Firestore toggle featured:", e));
    }
    toast.success("Featured status updated.");
  };

  // Banner Operations
  const addBanner = (bannerData) => {
    const newBanner = {
      ...bannerData,
      id: `banner-${Date.now()}`,
      order: banners.length + 1,
      active: true,
    };
    setBanners((prev) => [...prev, newBanner]);
    toast.success("New banner added successfully!");
    return newBanner;
  };

  const updateBanner = (id, updates) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
    toast.success("Banner updated.");
  };

  const deleteBanner = (id) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));
    toast.success("Banner deleted.");
  };

  const reorderBanners = (startIndex, endIndex) => {
    setBanners((prev) => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return result.map((b, idx) => ({ ...b, order: idx + 1 }));
    });
    toast.success("Banners reordered.");
  };

  // Community Operations (Local + Firebase Firestore synchronization)
  const createPost = async (postData) => {
    const tempId = postData.id || `post-${Date.now()}`;
    const newPost = {
      ...postData,
      id: tempId,
      upvotes: 0,
      commentsCount: 0,
      comments: [],
      createdAt: new Date().toISOString(),
      userHasUpvoted: false,
      isPinned: Boolean(postData.isPinned),
    };
    // Optimistic local update
    setPosts((prev) => [newPost, ...prev]);

    try {
      const savedDoc = await createFirestorePost(newPost);
      if (savedDoc && savedDoc.id) {
        setPosts((prev) => prev.map((p) => (p.id === tempId ? { ...savedDoc, userHasUpvoted: false } : p)));
      }
      toast.success("Post published to community!");
      return savedDoc || newPost;
    } catch (err) {
      console.warn("Firestore createPost notice:", err);
      toast.success("Post published to community!");
      return newPost;
    }
  };

  const upvotePost = async (postId) => {
    let currentUpvotes = 0;
    let currentHasUpvoted = false;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          currentUpvotes = Number(p.upvotes) || 0;
          currentHasUpvoted = Boolean(p.userHasUpvoted);
          return {
            ...p,
            upvotes: currentHasUpvoted ? Math.max(0, currentUpvotes - 1) : currentUpvotes + 1,
            userHasUpvoted: !currentHasUpvoted,
          };
        }
        return p;
      })
    );

    try {
      await upvoteFirestorePost(postId, currentUpvotes, currentHasUpvoted);
    } catch (err) {
      console.warn("Firestore upvote notice:", err);
    }
  };

  const addComment = async (postId, comment) => {
    const newComment = {
      id: `comm-${Date.now()}`,
      ...comment,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    let targetPost = null;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          targetPost = p;
          return {
            ...p,
            commentsCount: (p.commentsCount || 0) + 1,
            comments: [...(p.comments || []), newComment],
          };
        }
        return p;
      })
    );
    toast.success("Comment posted!");

    try {
      await addFirestoreComment(postId, newComment, targetPost);
    } catch (err) {
      console.warn("Firestore addComment notice:", err);
    }
  };

  const deletePost = async (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    toast.success("Post deleted.");
    try {
      await deleteFirestorePost(postId);
    } catch (err) {
      console.warn("Firestore deletePost notice:", err);
    }
  };

  const togglePinPost = async (postId) => {
    let currentPinned = false;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          currentPinned = Boolean(p.isPinned);
          return { ...p, isPinned: !currentPinned };
        }
        return p;
      })
    );
    toast.success("Post pin status updated.");
    try {
      await togglePinFirestorePost(postId, currentPinned);
    } catch (err) {
      console.warn("Firestore togglePinPost notice:", err);
    }
  };

  const deleteComment = (postId, commentId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            commentsCount: Math.max(0, (p.commentsCount || 1) - 1),
            comments: (p.comments || []).filter((c) => c.id !== commentId),
          };
        }
        return p;
      })
    );
    toast.success("Comment removed.");
  };

  // User Management
  const toggleUserStatus = (uid) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.uid === uid) {
          const newStatus = u.status === "suspended" ? "active" : "suspended";
          toast.success(`User ${newStatus === "suspended" ? "suspended" : "reactivated"}`);
          return { ...u, status: newStatus };
        }
        return u;
      })
    );
  };

  // Receipt Operations
  const addReceipt = (receiptData) => {
    const newReceipt = {
      ...receiptData,
      id: `rec-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      emailStatus: "Pending",
    };
    setReceipts((prev) => [newReceipt, ...prev]);
    return newReceipt;
  };

  const sendReceiptToCustomer = async (receipt) => {
    try {
      const pdfBase64 = getReceiptPDFBase64(receipt);
      const res = await sendReceiptEmail(receipt, pdfBase64);

      if (res && res.success === false) {
        toast.error(`Brevo Email Error: ${res.message || "Failed to deliver email"}`);
        return res;
      }

      const isSimulated = Boolean(res?.simulated);
      setReceipts((prev) =>
        prev.map((r) =>
          r.id === receipt.id || r.receiptNumber === receipt.receiptNumber
            ? { ...r, emailStatus: isSimulated ? "Simulated" : "Sent" }
            : r
        )
      );

      if (isSimulated) {
        toast.success(`Receipt ready! (Dev mode: email logged to server)`);
      } else {
        toast.success(`Receipt sent via Brevo to ${receipt.buyerEmail}!`);
      }
      return res;
    } catch (err) {
      console.error("Error sending receipt email:", err);
      toast.error("Failed to send receipt email");
      throw err;
    }
  };

  const handleUpdateSettings = (newSettings) => {
    setSettings((prev) => {
      const merged = typeof newSettings === "function" ? newSettings(prev) : { ...prev, ...newSettings };
      localStorage.setItem("mlbb_settings", JSON.stringify(merged));
      saveSettingsToFirestore(merged).catch((e) => console.warn("Firestore save settings:", e));
      return merged;
    });
  };

  return (
    <DataContext.Provider
      value={{
        settings,
        setSettings: handleUpdateSettings,
        accounts,
        categories,
        setCategories,
        banners,
        posts,
        receipts,
        users,
        addAccount,
        updateAccount,
        deleteAccount,
        markAccountAsSold,
        restoreAccount,
        toggleFeatured,
        addBanner,
        updateBanner,
        deleteBanner,
        reorderBanners,
        createPost,
        upvotePost,
        addComment,
        deletePost,
        togglePinPost,
        deleteComment,
        toggleUserStatus,
        addReceipt,
        sendReceiptToCustomer,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}


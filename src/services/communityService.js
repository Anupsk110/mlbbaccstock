// Firebase Firestore Community Service for Zyren Store
import {
  db,
  auth,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  signInAnonymously
} from "./firebase";
import { INITIAL_POSTS } from "../data/mockData";

const COMMUNITY_COLLECTION = "community";

/**
 * Filter object to only allowed Firestore keys for community posts
 */
function sanitizePostData(raw) {
  const allowed = [
    "id",
    "title",
    "content",
    "category",
    "image",
    "authorName",
    "authorRole",
    "authorAvatar",
    "authorUid",
    "authorEmail",
    "uid",
    "upvotes",
    "commentsCount",
    "comments",
    "isPinned",
    "userHasUpvoted",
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
 * Filter object to only allowed Firestore keys for comments
 */
function sanitizeCommentData(raw) {
  const allowed = [
    "id",
    "authorName",
    "authorAvatar",
    "authorUid",
    "authorEmail",
    "uid",
    "content",
    "likes",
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
 * Ensure user has a valid Firebase Auth session (anonymous fallback if not signed in)
 */
export async function ensureFirebaseAuth() {
  if (!auth) return null;
  if (auth.currentUser) return auth.currentUser;

  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err) {
    console.warn("Anonymous Firebase Auth notice:", err.message);
    return null;
  }
}

/**
 * Seed initial mock posts - Disabled (Clean slate mode for production)
 */
export async function seedInitialCommunityPostsIfEmpty() {
  return;
}

/**
 * Subscribe to real-time community posts stream
 */
export function subscribeToCommunityPosts(onPostsUpdated, onError) {
  if (!db) {
    if (onError) onError(new Error("Firestore database not initialized"));
    return () => {};
  }

  const DEMO_POST_IDS = ["post-1", "post-2", "post-3"];

  try {
    const colRef = collection(db, COMMUNITY_COLLECTION);
    // Realtime listener
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          onPostsUpdated([]);
          return;
        }

        const items = [];
        snapshot.forEach((docSnap) => {
          if (DEMO_POST_IDS.includes(docSnap.id)) {
            // Asynchronously clean up demo post from Firestore
            deleteDoc(doc(db, COMMUNITY_COLLECTION, docSnap.id)).catch(() => {});
          } else {
            items.push({
              id: docSnap.id,
              ...docSnap.data()
            });
          }
        });

        // Client-side sort by pinned first, then newest
        items.sort((a, b) => {
          if (a.isPinned && !b.isPinned) return -1;
          if (!a.isPinned && b.isPinned) return 1;
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        });

        onPostsUpdated(items);
      },
      (err) => {
        console.warn("Community posts onSnapshot notice:", err.message);
        if (onError) onError(err);
      }
    );

    return unsubscribe;
  } catch (err) {
    console.warn("Failed to subscribe to community posts:", err.message);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Create a new post in Firestore
 */
export async function createFirestorePost(postInput) {
  const firebaseUser = await ensureFirebaseAuth();
  const postId = postInput.id || `post-${Date.now()}`;
  const now = new Date().toISOString();

  const authorUid = firebaseUser?.uid || postInput.authorUid || "community_user";

  const postDoc = sanitizePostData({
    id: postId,
    title: postInput.title.trim(),
    content: postInput.content.trim(),
    category: postInput.category || "Discussion",
    image: postInput.image || "",
    authorName: postInput.authorName || "Community Member",
    authorRole: postInput.authorRole || "Member",
    authorAvatar: postInput.authorAvatar || "/USER PFP/pfp 1.jpg",
    authorUid: authorUid,
    authorEmail: postInput.authorEmail || firebaseUser?.email || "",
    uid: authorUid,
    upvotes: 0,
    commentsCount: 0,
    comments: [],
    isPinned: Boolean(postInput.isPinned),
    userHasUpvoted: false,
    createdAt: now,
    updatedAt: now
  });

  if (db) {
    try {
      const docRef = doc(db, COMMUNITY_COLLECTION, postId);
      await setDoc(docRef, postDoc);
    } catch (err) {
      console.warn("Firestore post save notice (falling back locally):", err.message);
    }
  }

  return postDoc;
}

/**
 * Upvote / Downvote a post in Firestore
 */
export async function upvoteFirestorePost(postId, currentUpvotes = 0, userHasUpvoted = false) {
  await ensureFirebaseAuth();
  const nextUpvotes = userHasUpvoted ? Math.max(0, currentUpvotes - 1) : currentUpvotes + 1;
  const nextUserHasUpvoted = !userHasUpvoted;

  if (db) {
    try {
      const docRef = doc(db, COMMUNITY_COLLECTION, postId);
      await updateDoc(docRef, {
        upvotes: nextUpvotes,
        userHasUpvoted: nextUserHasUpvoted
      });
    } catch (err) {
      console.warn("Firestore upvote notice:", err.message);
    }
  }

  return { upvotes: nextUpvotes, userHasUpvoted: nextUserHasUpvoted };
}

/**
 * Add a comment to a post in Firestore
 */
export async function addFirestoreComment(postId, commentInput, existingPost) {
  const firebaseUser = await ensureFirebaseAuth();
  const commentId = `comm-${Date.now()}`;
  const now = new Date().toISOString();
  const authorUid = firebaseUser?.uid || commentInput.authorUid || "community_user";

  const newComment = sanitizeCommentData({
    id: commentId,
    authorName: commentInput.authorName || "Community Member",
    authorAvatar: commentInput.authorAvatar || "/USER PFP/pfp 1.jpg",
    authorUid: authorUid,
    authorEmail: commentInput.authorEmail || firebaseUser?.email || "",
    uid: authorUid,
    content: commentInput.content.trim(),
    likes: 0,
    createdAt: now,
    updatedAt: now
  });

  if (db) {
    // 1. Write to subcollection community/{postId}/comments/{commentId}
    try {
      const commentDocRef = doc(db, COMMUNITY_COLLECTION, postId, "comments", commentId);
      await setDoc(commentDocRef, newComment);
    } catch (err) {
      console.warn("Subcollection comment write notice:", err.message);
    }

    // 2. Also try updating parent document's comments array and count
    try {
      const postRef = doc(db, COMMUNITY_COLLECTION, postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const pData = postSnap.data();
        const existingComments = Array.isArray(pData.comments) ? pData.comments : [];
        await updateDoc(postRef, {
          commentsCount: (pData.commentsCount || 0) + 1,
          comments: [...existingComments, newComment],
          updatedAt: now
        });
      }
    } catch (err) {
      console.warn("Parent post comment array update notice:", err.message);
    }
  }

  return newComment;
}

/**
 * Subscribe to comments subcollection for a single post
 */
export function subscribeToPostComments(postId, onCommentsUpdated, onError) {
  if (!db || !postId) return () => {};

  try {
    const commentsColRef = collection(db, COMMUNITY_COLLECTION, postId, "comments");
    return onSnapshot(
      commentsColRef,
      (snapshot) => {
        const comments = [];
        snapshot.forEach((docSnap) => {
          comments.push({
            id: docSnap.id,
            ...docSnap.data()
          });
        });
        comments.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
        onCommentsUpdated(comments);
      },
      (err) => {
        console.warn("Comments onSnapshot notice:", err.message);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn("Failed to subscribe to comments subcollection:", err.message);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Delete a post from Firestore
 */
export async function deleteFirestorePost(postId) {
  if (!db || !postId) return;
  try {
    const docRef = doc(db, COMMUNITY_COLLECTION, postId);
    await deleteDoc(docRef);
  } catch (err) {
    console.warn("Firestore delete post notice:", err.message);
  }
}

/**
 * Toggle pin status of a post
 */
export async function togglePinFirestorePost(postId, currentPinned) {
  if (!db || !postId) return;
  try {
    const docRef = doc(db, COMMUNITY_COLLECTION, postId);
    await updateDoc(docRef, {
      isPinned: !currentPinned,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore toggle pin notice:", err.message);
  }
}

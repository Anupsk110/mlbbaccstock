import express from "express";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const CLOUD_NAME = (process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || "ls56wlxg").trim();
const API_KEY = (process.env.CLOUDINARY_API_KEY || "").trim();
const API_SECRET = (process.env.CLOUDINARY_API_SECRET || "").trim();
const ACCOUNTS_PUBLIC_ID = "zyren_store/data/accounts";

// In-memory cache for ultra-fast response
let inMemoryAccounts = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 3000; // 3 seconds cache

/**
 * Fetch accounts JSON from Cloudinary CDN
 */
async function fetchAccountsFromCloudinary() {
  const now = Date.now();
  if (inMemoryAccounts && now - lastFetchTime < CACHE_TTL_MS) {
    return inMemoryAccounts;
  }

  const url = `https://res.cloudinary.com/${CLOUD_NAME}/raw/upload/${ACCOUNTS_PUBLIC_ID}.json?t=${now}`;
  try {
    const res = await fetch(url, { headers: { "Cache-Control": "no-cache" } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        inMemoryAccounts = data;
        lastFetchTime = now;
        return data;
      }
    }
  } catch (err) {
    console.warn("Could not fetch accounts from Cloudinary:", err.message);
  }
  return inMemoryAccounts || [];
}

/**
 * Save accounts array to Cloudinary raw JSON
 */
async function saveAccountsToCloudinary(accounts) {
  inMemoryAccounts = accounts;
  lastFetchTime = Date.now();

  if (!API_KEY || !API_SECRET || !CLOUD_NAME) {
    console.warn("Cloudinary API credentials missing on server, accounts saved in memory only");
    return accounts;
  }

  try {
    const auth = Buffer.from(`${API_KEY}:${API_SECRET}`).toString("base64");
    const form = new FormData();
    form.append("public_id", ACCOUNTS_PUBLIC_ID);
    form.append("overwrite", "true");
    const jsonStr = JSON.stringify(accounts);
    const blob = new Blob([jsonStr], { type: "application/json" });
    form.append("file", blob, "accounts.json");

    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}` },
      body: form,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("Cloudinary raw save notice:", res.status, errText);
    }
  } catch (err) {
    console.warn("Error uploading accounts to Cloudinary:", err.message);
  }

  return accounts;
}

// GET /api/accounts
router.get("/", async (req, res) => {
  try {
    const accounts = await fetchAccountsFromCloudinary();
    res.json(accounts);
  } catch (err) {
    res.status(500).json({ error: err.message, accounts: inMemoryAccounts || [] });
  }
});

// POST /api/accounts (add or update)
router.post("/", async (req, res) => {
  try {
    const incoming = req.body;
    if (!incoming || !incoming.id) {
      return res.status(400).json({ error: "Account data with valid 'id' is required" });
    }

    const currentAccounts = await fetchAccountsFromCloudinary();
    const existingIndex = currentAccounts.findIndex((a) => a.id === incoming.id);

    let updatedList;
    if (existingIndex >= 0) {
      updatedList = [...currentAccounts];
      updatedList[existingIndex] = {
        ...updatedList[existingIndex],
        ...incoming,
        updatedAt: incoming.updatedAt || new Date().toISOString()
      };
    } else {
      updatedList = [incoming, ...currentAccounts];
    }

    await saveAccountsToCloudinary(updatedList);
    res.json({ success: true, account: incoming, accounts: updatedList });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/accounts/batch (sync multiple accounts e.g. from local storage migration)
router.post("/batch", async (req, res) => {
  try {
    const { accounts: incomingList } = req.body;
    if (!Array.isArray(incomingList)) {
      return res.status(400).json({ error: "Expected 'accounts' array" });
    }

    const currentAccounts = await fetchAccountsFromCloudinary();
    const map = new Map();
    for (const acc of currentAccounts) {
      if (acc && acc.id) map.set(acc.id, acc);
    }
    for (const acc of incomingList) {
      if (acc && acc.id) {
        const existing = map.get(acc.id) || {};
        map.set(acc.id, { ...existing, ...acc });
      }
    }

    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );

    await saveAccountsToCloudinary(merged);
    res.json({ success: true, count: merged.length, accounts: merged });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/accounts/:id
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const currentAccounts = await fetchAccountsFromCloudinary();
    const filtered = currentAccounts.filter((a) => a.id !== id);
    await saveAccountsToCloudinary(filtered);
    res.json({ success: true, accounts: filtered });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

// Secure Email Service calling backend Brevo API endpoints

const CONFIGURED_API_URL = import.meta.env.PROD ? "/api" : (import.meta.env.VITE_API_URL || "/api");

/**
 * Helper to call backend email endpoints with multi-port / proxy auto-fallback
 */
async function callEmailApi(endpointPath, payload) {
  const candidates = [
    CONFIGURED_API_URL ? `${CONFIGURED_API_URL}${endpointPath}` : null,
    `/api${endpointPath}`,
    !import.meta.env.PROD ? `http://localhost:5001/api${endpointPath}` : null,
    !import.meta.env.PROD ? `http://localhost:5000/api${endpointPath}` : null,
  ].filter((url, index, self) => url && self.indexOf(url) === index);

  let lastError = null;

  for (const url of candidates) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          success: false,
          message: data.details || data.error || data.message || `Server returned ${response.status}`,
        };
      }

      return data;
    } catch (err) {
      lastError = err;
      // Network/fetch error on this candidate URL, try next candidate
      continue;
    }
  }

  // All endpoints failed to connect
  console.error("Backend email dispatch error across all endpoints:", lastError?.message);
  return {
    success: false,
    isOffline: true,
    message: `Backend server is not reachable (${lastError?.message || "Connection refused"}). Ensure you are running 'npm run dev'.`,
  };
}

/**
 * Send welcome email via Brevo backend
 */
export async function sendWelcomeEmail(email, displayName) {
  const res = await callEmailApi("/email/welcome", { email, displayName });
  if (res.isOffline) {
    console.warn("Backend welcome email simulated (server offline):", res.message);
    return { success: true, simulated: true };
  }
  return res;
}

/**
 * Send new account listing announcement to opted-in users
 */
export async function sendNewListingEmail(account, recipients = []) {
  const res = await callEmailApi("/email/new-listing", { account, recipients });
  if (res.isOffline) {
    console.warn("Backend new listing email simulated (server offline):", res.message);
    return { success: true, simulated: true, count: recipients.length };
  }
  return res;
}

/**
 * Membership notification (legacy/no-op)
 */
export async function sendMembershipEmail() {
  return { success: true, simulated: true };
}

/**
 * Send payment receipt email with PDF attachment
 */
export async function sendReceiptEmail(receipt, pdfBase64 = null) {
  return await callEmailApi("/email/receipt", { receipt, pdfBase64 });
}

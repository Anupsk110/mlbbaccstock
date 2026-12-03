import express from "express";
import * as brevo from "@getbrevo/brevo";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Initialize Brevo API client
const apiKey = process.env.BREVO_API_KEY;
let apiInstance = null;

if (apiKey && apiKey.length > 5) {
  try {
    apiInstance = new brevo.TransactionalEmailsApi();
    apiInstance.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, apiKey);
    console.log("Brevo API client initialized successfully.");
  } catch (err) {
    console.warn("Could not initialize Brevo client:", err.message);
  }
}

// Helper to extract clean error message from Brevo SDK errors
function extractBrevoError(err) {
  if (!err) return "Unknown error occurred";
  if (err.body) {
    if (typeof err.body === "object" && err.body.message) return err.body.message;
    if (typeof err.body === "string") {
      try {
        const parsed = JSON.parse(err.body);
        if (parsed.message) return parsed.message;
      } catch {}
      return err.body;
    }
  }
  if (err.response?.body?.message) return err.response.body.message;
  return err.message || "Failed to send email via Brevo";
}

const sender = {
  email: process.env.BREVO_SENDER_EMAIL || "rohitsaha4868@gmail.com",
  name: process.env.BREVO_SENDER_NAME || "Zyren Store",
};

const replyTo = {
  email: process.env.BREVO_REPLY_TO || "Zyrenstoremlbb@gmail.com",
  name: "Zyren Store Support",
};

/**
 * 1. Welcome Email
 */
router.post("/welcome", async (req, res) => {
  const { email, displayName } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  const subject = "Welcome to Zyren Store! Your Premium Account Journey Begins";
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #0b0b14; padding: 24px; color: #f1f5f9;">
      <div style="max-width: 600px; margin: auto; background: #131320; border-radius: 16px; overflow: hidden; border: 1px solid #232338;">
        <div style="background: linear-gradient(135deg, #7c5cfc, #4c1d95); padding: 28px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">ZYREN STORE</h1>
          <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.9; letter-spacing: 0.5px;">Play More. Own More. | Verified MLBB Marketplace</p>
        </div>
        <div style="padding: 28px;">
          <h2 style="color: #a78bfa; font-size: 20px; margin-top: 0;">Welcome, ${displayName || "Gamer"}! 👋</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
            We are thrilled to welcome you to <strong>Zyren Store</strong>, your premier marketplace for verified Mobile Legends: Bang Bang collector accounts and game services.
          </p>
          <div style="background: #1a1a2e; border-left: 4px solid #7c5cfc; padding: 14px 18px; margin: 20px 0; border-radius: 6px;">
            <p style="margin: 0; font-size: 13px; color: #e2e8f0; line-height: 1.5;">
              🛡️ <strong>100% Secure Transfer:</strong> All accounts undergo strict verification, clean Moonton binding surrender, and full buyer protection.
            </p>
          </div>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
            Explore handpicked collector accounts, diamond top-ups, and connect directly with our support team on WhatsApp.
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="https://zyrenstore.in/accounts" style="background: linear-gradient(135deg, #7c5cfc, #6d28d9); color: #ffffff; padding: 13px 28px; text-decoration: none; border-radius: 9999px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 14px rgba(124, 92, 252, 0.4);">
              Browse Available Accounts &rarr;
            </a>
          </div>
          <div style="border-top: 1px solid #232338; margin-top: 28px; padding-top: 20px; font-size: 12px; color: #94a3b8; text-align: center; line-height: 1.6;">
            <p style="margin: 0 0 6px;">Need assistance? We're here 24/7:</p>
            <p style="margin: 0;">
              📱 WhatsApp: <strong>+91 7005322423</strong> | ✉️ Email: <strong>Zyrenstoremlbb@gmail.com</strong>
            </p>
            <p style="margin: 6px 0 0;">
              📸 Instagram: <a href="https://www.instagram.com/zyren_official_store/" style="color: #a78bfa; text-decoration: none;">@zyren_official_store</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  const textContent = `
Welcome to Zyren Store, ${displayName || "Gamer"}!

We are thrilled to welcome you to Zyren Store, your premier marketplace for verified Mobile Legends: Bang Bang accounts and game services.

100% Secure Transfer: All accounts undergo strict verification, clean Moonton binding surrender, and full buyer protection.

Need assistance?
WhatsApp: +91 7005322423 | Email: Zyrenstoremlbb@gmail.com
Instagram: https://www.instagram.com/zyren_official_store/

Zyren Store - Play More. Own More.
  `.trim();

  if (apiInstance) {
    try {
      const sendSmtpEmail = new brevo.SendSmtpEmail();
      sendSmtpEmail.subject = subject;
      sendSmtpEmail.htmlContent = htmlContent;
      sendSmtpEmail.textContent = textContent;
      sendSmtpEmail.sender = sender;
      sendSmtpEmail.replyTo = replyTo;
      sendSmtpEmail.to = [{ email, name: displayName || "MLBB Gamer" }];
      sendSmtpEmail.tags = ["welcome", "onboarding"];

      const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
      return res.json({ success: true, messageId: data.messageId });
    } catch (err) {
      const details = extractBrevoError(err);
      console.error("Brevo email send error:", details, err);
      return res.status(500).json({ error: "Failed to send email via Brevo", details });
    }
  }

  // Simulated email delivery when API key is not configured
  console.log(`[SIMULATED BREVO EMAIL] Welcome email sent to: ${email}`);
  return res.json({
    success: true,
    simulated: true,
    message: "Email logged in console. Set BREVO_API_KEY in .env for live SMTP delivery.",
  });
});

/**
 * 2. New Account Listing Broadcast
 */
router.post("/new-listing", async (req, res) => {
  const { account, recipients } = req.body;
  if (!account || !recipients || !recipients.length) {
    return res.status(400).json({ error: "Account details and recipients list required" });
  }

  const subject = `🔥 New Account Listed: ${account.title} (${account.category}) | Zyren Store`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #0b0b14; padding: 24px; color: #f1f5f9;">
      <div style="max-width: 600px; margin: auto; background: #131320; border-radius: 16px; overflow: hidden; border: 1px solid #232338;">
        <div style="background: linear-gradient(135deg, #7c5cfc, #4c1d95); padding: 24px; text-align: center; color: #ffffff;">
          <h2 style="margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.5px;">ZYREN STORE - NEW LISTING ALERT</h2>
        </div>
        <div style="padding: 24px;">
          ${account.mainImage ? `<img src="${account.mainImage}" alt="${account.title}" style="width: 100%; height: 260px; object-fit: cover; border-radius: 10px; margin-bottom: 16px;" />` : ""}
          <span style="background: rgba(124, 92, 252, 0.2); color: #a78bfa; border: 1px solid rgba(124, 92, 252, 0.4); padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: bold;">
            ${account.category}
          </span>
          <h3 style="font-size: 22px; margin: 12px 0 6px; color: #ffffff;">${account.title}</h3>
          <p style="font-size: 14px; color: #94a3b8; margin-bottom: 16px;">
            Rank: <strong style="color: #f1f5f9;">${account.highestRank}</strong> | Skins: <strong style="color: #f1f5f9;">${account.totalSkins}</strong> | Heroes: <strong style="color: #f1f5f9;">${account.totalHeroes}</strong>
          </p>
          <p style="font-size: 22px; font-weight: bold; color: #a78bfa; margin: 0 0 20px;">
            ₹${account.priceINR?.toLocaleString("en-IN")} <span style="font-size: 14px; color: #64748b; font-weight: normal;">(≈$${account.priceUSD})</span>
          </p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="https://zyrenstore.in/account/${account.id}" style="background: #7c5cfc; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 9999px; font-weight: bold; font-size: 14px; display: inline-block;">
              View Account & Details &rarr;
            </a>
          </div>
          <p style="font-size: 12px; color: #64748b; text-align: center; margin-top: 20px;">
            You received this email because you opted into new MLBB account notifications on Zyren Store.
          </p>
        </div>
      </div>
    </div>
  `;

  if (apiInstance) {
    try {
      const sendSmtpEmail = new brevo.SendSmtpEmail();
      sendSmtpEmail.subject = subject;
      sendSmtpEmail.htmlContent = htmlContent;
      sendSmtpEmail.sender = sender;
      sendSmtpEmail.replyTo = replyTo;
      sendSmtpEmail.to = recipients.map((r) => ({ email: r }));

      const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
      return res.json({ success: true, count: recipients.length, messageId: data.messageId });
    } catch (err) {
      const details = extractBrevoError(err);
      console.error("Brevo broadcast error:", details, err);
      return res.status(500).json({ error: "Failed to broadcast email", details });
    }
  }

  console.log(`[SIMULATED BREVO BROADCAST] New listing email sent to ${recipients.length} recipients`);
  return res.json({
    success: true,
    simulated: true,
    count: recipients.length,
    message: "Broadcast logged. Set BREVO_API_KEY in .env for live email broadcast.",
  });
});

/**
 * 3. Membership Activation Email
 */
router.post("/membership", async (req, res) => {
  const { email, userName, membershipPlan } = req.body;
  if (!email || !membershipPlan) return res.status(400).json({ error: "Missing required fields" });

  const subject = `🎉 Your Zyren Store ${membershipPlan.name} Membership is Active!`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; background-color: #0b0b14; padding: 24px; color: #f1f5f9;">
      <div style="max-width: 600px; margin: auto; background: #131320; border-radius: 16px; overflow: hidden; border: 1px solid #232338;">
        <div style="background: linear-gradient(135deg, #7c5cfc, #4c1d95); padding: 24px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 22px; font-weight: 800;">MEMBERSHIP ACTIVATED</h1>
          <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Zyren Store VIP Club</p>
        </div>
        <div style="padding: 24px;">
          <h2 style="color: #a78bfa; margin-top: 0;">Welcome to ${membershipPlan.name} Tier, ${userName || "Member"}! 👑</h2>
          <p style="font-size: 14px; line-height: 1.6; color: #cbd5e1;">
            Your VIP membership has been successfully activated. You can now enjoy <strong>${membershipPlan.discountPercentage}% discount</strong> on all MLBB accounts listed on our marketplace.
          </p>
          <div style="background: #1a1a2e; border: 1px solid #3b3b55; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0 0 8px; font-weight: bold; color: #f59e0b;">Your Benefits:</p>
            <ul style="margin: 0; padding-left: 20px; font-size: 13px; color: #e2e8f0; line-height: 1.6;">
              ${(membershipPlan.benefits || []).map((b) => `<li>${b}</li>`).join("")}
            </ul>
          </div>
          <p style="font-size: 13px; color: #94a3b8; line-height: 1.5;">
            When buying any account, simply provide your registered email: <strong style="color: #f1f5f9;">${email}</strong> to automatically claim your VIP discount.
          </p>
          <div style="border-top: 1px solid #232338; margin-top: 24px; padding-top: 16px; font-size: 12px; color: #64748b; text-align: center;">
            WhatsApp: +91 7005322423 | Email: Zyrenstoremlbb@gmail.com
          </div>
        </div>
      </div>
    </div>
  `;

  if (apiInstance) {
    try {
      const sendSmtpEmail = new brevo.SendSmtpEmail();
      sendSmtpEmail.subject = subject;
      sendSmtpEmail.htmlContent = htmlContent;
      sendSmtpEmail.sender = sender;
      sendSmtpEmail.replyTo = replyTo;
      sendSmtpEmail.to = [{ email, name: userName || "Member" }];

      const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
      return res.json({ success: true, messageId: data.messageId });
    } catch (err) {
      const details = extractBrevoError(err);
      console.error("Brevo membership email error:", details);
      return res.status(500).json({ error: "Failed to send membership email", details });
    }
  }

  console.log(`[SIMULATED BREVO MEMBERSHIP] Membership email sent to: ${email}`);
  return res.json({ success: true, simulated: true });
});

/**
 * 4. Payment Receipt with PDF Attachment via Brevo API
 */
router.post("/receipt", async (req, res) => {
  const { receipt, pdfBase64 } = req.body;
  if (!receipt || !receipt.buyerEmail) {
    return res.status(400).json({ error: "Receipt data and buyer email required" });
  }

  const subject = `Payment Receipt - ${receipt.receiptNumber} | Zyren Store`;
  const formattedINR = (val) => (val ? `₹${Number(val).toLocaleString("en-IN")}` : "₹0");
  const formattedUSD = (val) => (val ? `$${Number(val)}` : "$0");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Receipt - Zyren Store</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0b0b14; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f1f5f9;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0b0b14; padding: 30px 15px;">
        <tr>
          <td align="center">
            <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 620px; background-color: #131320; border-radius: 16px; overflow: hidden; border: 1px solid #232338; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
              
              <!-- Header Banner -->
              <tr>
                <td style="background: linear-gradient(135deg, #7c5cfc, #4c1d95); padding: 32px 28px; text-align: center; color: #ffffff;">
                  <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1.5px;">ZYREN STORE</h1>
                  <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.92; letter-spacing: 0.5px;">OFFICIAL PAYMENT RECEIPT</p>
                  <div style="display: inline-block; margin-top: 14px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.3); padding: 4px 14px; border-radius: 9999px; font-size: 12px; font-weight: 600;">
                    Receipt #: ${receipt.receiptNumber}
                  </div>
                </td>
              </tr>

              <!-- Receipt Content -->
              <tr>
                <td style="padding: 28px;">
                  
                  <p style="font-size: 15px; color: #cbd5e1; margin-top: 0; line-height: 1.6;">
                    Dear <strong style="color: #ffffff;">${receipt.buyerName || "Valued Customer"}</strong>,
                  </p>
                  <p style="font-size: 14px; line-height: 1.6; color: #94a3b8; margin-bottom: 24px;">
                    Thank you for choosing <strong style="color: #a78bfa;">Zyren Store</strong>. Your payment has been verified and processed successfully. Your account delivery details and receipt specifications are summarized below.
                  </p>

                  <!-- Order Information Card -->
                  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #1a1a2e; border: 1px solid #2d2d48; border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
                    <tr style="background-color: #23233d;">
                      <td colspan="2" style="padding: 12px 18px; font-size: 12px; font-weight: bold; color: #a78bfa; letter-spacing: 0.5px; text-transform: uppercase;">
                        Order Specifications
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8; width: 40%;">Account:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; font-weight: 600; color: #ffffff;">
                        ${receipt.accountTitle || "MLBB Account"}
                      </td>
                    </tr>
                    ${receipt.accountCategory ? `
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8;">Tier / Category:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #f59e0b; font-weight: 600;">
                        ${receipt.accountCategory}
                      </td>
                    </tr>` : ""}
                    ${receipt.accountRank ? `
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8;">Rank & Specs:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #cbd5e1;">
                        ${receipt.accountRank} • ${receipt.totalSkins || "0"} Skins • ${receipt.totalHeroes || "0"} Heroes
                      </td>
                    </tr>` : ""}
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8;">Payment Channel:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #cbd5e1;">
                        ${receipt.paymentMethod || "WhatsApp Escrow / Direct UPI"}
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8;">Payment Status:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #10b981; font-weight: bold;">
                        ✓ VERIFIED & PAID
                      </td>
                    </tr>
                    ${receipt.discountAmountINR > 0 ? `
                    <tr>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #94a3b8;">Discount Applied:</td>
                      <td style="padding: 12px 18px; border-bottom: 1px solid #262640; font-size: 13px; color: #ef4444; font-weight: 600;">
                        -${formattedINR(receipt.discountAmountINR)}
                      </td>
                    </tr>` : ""}
                    <tr style="background: rgba(124, 92, 252, 0.1);">
                      <td style="padding: 14px 18px; font-size: 14px; font-weight: bold; color: #a78bfa;">Total Paid:</td>
                      <td style="padding: 14px 18px; font-size: 16px; font-weight: 800; color: #a78bfa;">
                        ${formattedINR(receipt.finalAmountINR)} <span style="font-size: 12px; color: #94a3b8; font-weight: normal;">(≈${formattedUSD(receipt.finalAmountUSD)})</span>
                      </td>
                    </tr>
                  </table>

                  <!-- Thank you message box -->
                  <div style="background: rgba(124, 92, 252, 0.08); border: 1px dashed rgba(124, 92, 252, 0.4); border-radius: 12px; padding: 18px; margin-bottom: 24px; text-align: center;">
                    <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #ddd6fe; font-style: italic;">
                      "${receipt.thankYouMessage || "Thank you for choosing Zyren Store! We truly appreciate your trust and support. We hope you enjoy your new MLBB account. Welcome to our gaming community!"}"
                    </p>
                  </div>

                  <!-- PDF Attachment Notice -->
                  <div style="background-color: #1a1a2e; border-radius: 10px; padding: 14px 18px; margin-bottom: 28px; display: flex; align-items: center; border: 1px solid #2d2d48;">
                    <p style="margin: 0; font-size: 13px; color: #94a3b8; line-height: 1.5;">
                      📎 <strong style="color: #ffffff;">PDF Receipt Attached:</strong> A high-resolution, print-ready PDF copy of your receipt (${receipt.receiptNumber}.pdf) is attached to this email for your records.
                    </p>
                  </div>

                  <!-- Support & Official Contact Details -->
                  <div style="border-top: 1px solid #232338; padding-top: 24px; text-align: center;">
                    <p style="margin: 0 0 8px; font-size: 13px; font-weight: 600; color: #ffffff;">
                      Need assistance with your transfer or credentials?
                    </p>
                    <p style="margin: 0 0 6px; font-size: 13px; color: #94a3b8;">
                      WhatsApp: <strong style="color: #10b981;">+91 7005322423</strong> &bull; Email: <strong style="color: #cbd5e1;">Zyrenstoremlbb@gmail.com</strong>
                    </p>
                    <p style="margin: 6px 0 0; font-size: 12px;">
                      <a href="https://www.instagram.com/zyren_official_store/" style="color: #a78bfa; text-decoration: none;">Follow @zyren_official_store on Instagram</a>
                    </p>
                    <p style="margin: 18px 0 0; font-size: 11px; color: #64748b;">
                      &copy; ${new Date().getFullYear()} Zyren Store. All rights reserved. Secure MLBB Account Trading Platform.
                    </p>
                  </div>

                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const textContent = `
ZYREN STORE - OFFICIAL PAYMENT RECEIPT
Receipt Number: ${receipt.receiptNumber}
Date: ${new Date().toLocaleDateString("en-IN")}

Dear ${receipt.buyerName || "Valued Customer"},

Thank you for choosing Zyren Store! Your payment for ${receipt.accountTitle || "MLBB Account"} has been verified.

ORDER SPECIFICATIONS:
- Account: ${receipt.accountTitle || "MLBB Account"}
- Tier: ${receipt.accountCategory || "Collector Tier"}
- Rank & Specs: ${receipt.accountRank || "Mythical"} | ${receipt.totalSkins || 0} Skins | ${receipt.totalHeroes || 0} Heroes
- Total Paid: ${formattedINR(receipt.finalAmountINR)} (${formattedUSD(receipt.finalAmountUSD)})
- Payment Channel: ${receipt.paymentMethod || "WhatsApp Escrow / Direct"}
- Payment Status: Verified & Paid

Thank you note:
"${receipt.thankYouMessage || "Thank you for choosing Zyren Store! We truly appreciate your trust and support. We hope you enjoy your new MLBB account."}"

ATTACHMENT:
An official PDF receipt (${receipt.receiptNumber || "ZyrenStore-Receipt"}.pdf) is attached to this email.

NEED ASSISTANCE?
- WhatsApp: +91 7005322423
- Email: Zyrenstoremlbb@gmail.com
- Instagram: https://www.instagram.com/zyren_official_store/

Zyren Store - Play More. Own More.
  `.trim();

  if (apiInstance) {
    try {
      const sendSmtpEmail = new brevo.SendSmtpEmail();
      sendSmtpEmail.subject = subject;
      sendSmtpEmail.htmlContent = htmlContent;
      sendSmtpEmail.textContent = textContent;
      sendSmtpEmail.sender = sender;
      sendSmtpEmail.replyTo = replyTo;
      sendSmtpEmail.to = [{ email: receipt.buyerEmail, name: receipt.buyerName || "Buyer" }];
      sendSmtpEmail.tags = ["receipt", "order-confirmation"];
      sendSmtpEmail.headers = {
        "X-Mailin-Tag": "transactional-receipt",
        "X-Auto-Response-Suppress": "OOF, AutoReply",
      };

      if (pdfBase64) {
        sendSmtpEmail.attachment = [
          {
            name: `${receipt.receiptNumber || "ZyrenStore-Receipt"}.pdf`,
            content: pdfBase64,
          },
        ];
      }

      const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
      console.log(`[BREVO RECEIPT SUCCESS] Email sent to ${receipt.buyerEmail} (Message ID: ${data?.messageId || "ok"})`);
      return res.json({ success: true, messageId: data?.messageId });
    } catch (err) {
      const details = extractBrevoError(err);
      console.error("Brevo receipt attachment error:", details, err);
      return res.status(500).json({ error: "Failed to send receipt with PDF via Brevo", details });
    }
  }

  // Fallback simulation mode when BREVO_API_KEY is not configured
  console.log(`[SIMULATED BREVO RECEIPT] PDF Receipt emailed to: ${receipt.buyerEmail} for ${receipt.receiptNumber}`);
  return res.json({
    success: true,
    simulated: true,
    message: "Receipt email recorded and simulated. Attachments supported via Brevo API.",
  });
});

export default router;

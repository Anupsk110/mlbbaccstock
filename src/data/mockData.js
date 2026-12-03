// Comprehensive mock & default data for Zyren Store

export const INITIAL_SETTINGS = {
  websiteName: "Zyren Store",
  tagline: "Play More. Own More.",
  whatsappNumber: "+91 7005322423",
  whatsappPrefillBuy: "🎮 *NEW MLBB ACCOUNT ORDER* 🎮\n━━━━━━━━━━━━━━━━━━━━━\n📌 *Account:* {title}\n🆔 *Account ID:* {id}\n👑 *Collector Tier:* {collectorLevel}\n👕 *Stats:* {skins} Skins\n💰 *Price:* {price} (≈{priceUSD})\n👤 *Buyer Email:* {email}\n\n🖼️ *Stock Account Photo:* \n{image}\n\n🔗 *Website Link:* \n{url}\n━━━━━━━━━━━━━━━━━━━━━\nHello Zyren Store Admin! I want to purchase this account via official WhatsApp Escrow. Please guide me with payment and email surrender!",
  whatsappPrefillSell: "Hello! I want to sell my MLBB account through Zyren Store. Please guide me through the account evaluation and listing process.",
  contactEmail: "Zyrenstoremlbb@gmail.com",
  currency: "INR",
  inrToUsdRate: 0.012, // 1 INR = 0.012 USD (approx ₹83.3 = $1)
  discordUrl: "https://discord.gg/zyrenstore",
  youtubeUrl: "https://youtube.com/@zyrenstore",
  instagramUrl: "https://www.instagram.com/zyren_official_store/",
  twitterUrl: "https://x.com/zyrenstore",
  heroBadge: "✨ Welcome to Zyren Store",
  heroHeading: "Your Trusted MLBB Account Marketplace",
  heroSubheading: "Buy verified accounts, join our gaming community and get exclusive member benefits.",
  emailNotificationsEnabled: true,
  giveawayEnabled: true,
  giveawayTitle: "GIVEAWAY ALERT",
  giveawayImage: "/banners/giveaway-poster.jpg",
  giveawayButtonText: "Join our giveaways",
  giveawayLinkUrl: "https://whatsapp.com/channel/0029Vb8sj0RBqbr9WrPOQY30",
};

export const INITIAL_CATEGORIES = [
  "All Accounts",
  "Universal Collector",
  "World Collector",
  "Mega Collector",
  "Exalted Collector",
  "Renowned Collector",
  "Expert Collector",
  "Limited Edition",
  "High Rank Accounts",
  "Rare Skin Accounts"
];

export const INITIAL_BANNERS = [
  {
    id: "banner-1",
    badge: "✨ Welcome to Zyren Store",
    title: "Your Trusted MLBB Account Marketplace",
    highlightWord: "MLBB",
    subtitle: "Buy verified accounts, join our gaming community and get exclusive member benefits.",
    ctaPrimaryText: "Browse Accounts",
    ctaPrimaryLink: "/accounts",
    ctaSecondaryText: "Join Community",
    ctaSecondaryLink: "/community",
    image: "/banners/Moonlit Kagura in the Misty Garden.png",
    active: true,
    order: 1
  },
  {
    id: "banner-2",
    badge: "🔥 Verified Collector Accounts",
    title: "Browse High-Tier MLBB Collections",
    highlightWord: "Collections",
    subtitle: "Explore rare limited-edition anime crossovers, Aspirants, Legends, and Mythical Glory smurfs.",
    ctaPrimaryText: "Explore Accounts",
    ctaPrimaryLink: "/accounts",
    ctaSecondaryText: "Join Community",
    ctaSecondaryLink: "/community",
    image: "/banners/hirara second banner.png",
    active: true,
    order: 2
  },
  {
    id: "banner-3",
    badge: "💎 Sell Your Account",
    title: "Turn Your MLBB Account Into Cash",
    highlightWord: "Cash",
    subtitle: "Fast evaluation, highest payout rates, and safe escrow with verified community admins.",
    ctaPrimaryText: "Sell Account",
    ctaPrimaryLink: "/sell",
    ctaSecondaryText: "Chat on WhatsApp",
    ctaSecondaryLink: "https://wa.me/917005322423",
    image: "/banners/Moonlit Kagura in the Misty Garden.png",
    active: true,
    order: 3
  }
];

export const INITIAL_ACCOUNTS = [];

export const INITIAL_POSTS = [];

export const INITIAL_RECEIPTS = [];

export const INITIAL_USERS = [
  {
    uid: "admin-anup",
    email: "anupsk770@gmail.com",
    displayName: "Zyren Admin (Anup)",
    role: "admin",
    emailNotifications: true,
    photoURL: "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg",
    registeredAt: "2026-01-01T00:00:00.000Z",
    status: "active"
  },
  {
    uid: "admin-rohit",
    email: "rohitsaha4868@gmail.com",
    displayName: "Zyren Admin (Rohit)",
    role: "admin",
    emailNotifications: true,
    photoURL: "/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg",
    registeredAt: "2026-01-01T00:00:00.000Z",
    status: "active"
  }
];


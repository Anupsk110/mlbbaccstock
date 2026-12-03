import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Contexts
import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { DataProvider } from "./context/DataContext";

// Components
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import ReceiptModal from "./components/receipt/ReceiptModal";
import GiveawayModal from "./components/common/GiveawayModal";

// Pages
import HomePage from "./pages/HomePage";
import AccountsPage from "./pages/AccountsPage";
import SoldOutPage from "./pages/SoldOutPage";
import AccountDetailPage from "./pages/AccountDetailPage";
import SellAccountPage from "./pages/SellAccountPage";
import CommunityPage from "./pages/CommunityPage";
import PostDetailPage from "./pages/PostDetailPage";
import UserProfilePage from "./pages/UserProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import { TermsPage, PrivacyPolicyPage, RefundPolicyPage } from "./pages/PolicyPages";

// Admin Pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAccounts from "./pages/admin/AdminAccounts";
import AdminBanners from "./pages/admin/AdminBanners";
import AdminCommunity from "./pages/admin/AdminCommunity";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminReceipts from "./pages/admin/AdminReceipts";
import AdminSettings from "./pages/admin/AdminSettings";
import AnimatedBackground from "./components/common/AnimatedBackground";

function AuthProtected({ children }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 bg-[#0e0e18] p-8 rounded-3xl border border-[#1b1b2a] shadow-card">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-[#7c5cfc] p-0.5 animate-pulse">
            <img
              src="/website logo/ZYREN STORE FINAL LOGO DESIGN.jpg (1).jpeg"
              alt="Zyren Store"
              className="w-full h-full object-contain rounded-2xl bg-[#08080c]"
              onError={(e) => {
                e.currentTarget.src = "/zyren-logo.jpeg";
              }}
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <div className="w-2 h-2 rounded-full bg-[#7c5cfc] animate-ping" />
            <span>Connecting to Zyren Store...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/register" state={{ from: location }} replace />;
  }

  return children;
}

function AdminProtected({ children }) {
  const { currentUser, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#08080c] text-white">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <div className="w-2 h-2 rounded-full bg-[#7c5cfc] animate-ping" />
          <span>Verifying Admin Authorization...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function LayoutWrapper({ children, onOpenReceiptModal }) {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen flex flex-col bg-[#08080c] text-slate-100 transition-colors relative selection:bg-[#7c5cfc]/40 selection:text-white">
      {/* Dynamic Animated Ambient Background with Moving Grids, Shooting Beams & Rising Embers */}
      <AnimatedBackground />

      {!isAdminRoute && <Navbar />}
      <main className="flex-1 w-full relative z-10 pb-16 lg:pb-0">{children}</main>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

export default function App() {
  const [activeReceiptAccount, setActiveReceiptAccount] = useState(null);

  const openReceiptModal = (account) => {
    setActiveReceiptAccount(account);
  };

  const closeReceiptModal = () => {
    setActiveReceiptAccount(null);
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <CurrencyProvider>
          <AuthProvider>
            <DataProvider>
              <BrowserRouter>
                <LayoutWrapper onOpenReceiptModal={openReceiptModal}>
                <Routes>
                  {/* Public Unauthenticated Routes */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/refund" element={<RefundPolicyPage />} />

                  {/* Protected Storefront Routes (Require Login / Registration) */}
                  <Route path="/" element={<AuthProtected><HomePage /></AuthProtected>} />
                  <Route path="/topup" element={<Navigate to="/accounts" replace />} />
                  <Route path="/topup/:gameId" element={<Navigate to="/accounts" replace />} />
                  <Route path="/accounts" element={<AuthProtected><AccountsPage /></AuthProtected>} />
                  <Route path="/sold-out" element={<AuthProtected><SoldOutPage /></AuthProtected>} />
                  <Route
                    path="/account/:id"
                    element={<AuthProtected><AccountDetailPage onOpenReceiptModal={openReceiptModal} /></AuthProtected>}
                  />
                  <Route path="/sell" element={<AuthProtected><SellAccountPage /></AuthProtected>} />
                  <Route path="/community" element={<AuthProtected><CommunityPage /></AuthProtected>} />
                  <Route path="/community/post/:id" element={<AuthProtected><PostDetailPage /></AuthProtected>} />
                  <Route path="/profile" element={<AuthProtected><UserProfilePage /></AuthProtected>} />
                  <Route path="/about" element={<AuthProtected><AboutPage /></AuthProtected>} />
                  <Route path="/contact" element={<AuthProtected><ContactPage /></AuthProtected>} />

                  {/* Admin Dashboard Routes (Require Admin Authorization) */}
                  <Route path="/admin" element={<AdminProtected><AdminLayout /></AdminProtected>}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="accounts" element={<AdminAccounts />} />
                    <Route path="banners" element={<AdminBanners />} />
                    <Route path="community" element={<AdminCommunity />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="receipts" element={<AdminReceipts />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>
                </Routes>
              </LayoutWrapper>

              {/* Global Receipt Modal */}
              {activeReceiptAccount && (
                <ReceiptModal
                  account={activeReceiptAccount}
                  onClose={closeReceiptModal}
                />
              )}

              {/* Automatic Landing Giveaway Banner & Modal */}
              <GiveawayModal />

              {/* Notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: "#1e1735",
                    color: "#ffffff",
                    borderRadius: "16px",
                    border: "1px solid #3b2a5a",
                    fontSize: "12px",
                    fontWeight: "600",
                  },
                  success: {
                    iconTheme: {
                      primary: "#10b981",
                      secondary: "#ffffff",
                    },
                  },
                }}
              />
            </BrowserRouter>
          </DataProvider>
        </AuthProvider>
      </CurrencyProvider>
    </LanguageProvider>
  </ThemeProvider>
);
}


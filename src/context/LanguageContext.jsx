import React, { createContext, useContext, useState, useEffect } from "react";
import { TRANSLATIONS, translateCategory, translateRank } from "../translations/translations";

const LanguageContext = createContext();

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", dir: "ltr" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦", dir: "rtl" },
];

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem("zyren_language");
      if (saved && (saved === "en" || saved === "ar")) {
        return saved;
      }
    } catch (e) {
      console.warn("Could not read language from localStorage", e);
    }
    return "en";
  });

  const isRTL = language === "ar";
  const dir = isRTL ? "rtl" : "ltr";

  // Sync dir and lang on <html> whenever language changes
  useEffect(() => {
    try {
      localStorage.setItem("zyren_language", language);
    } catch (e) {}

    document.documentElement.dir = dir;
    document.documentElement.lang = language;

    if (isRTL) {
      document.documentElement.classList.add("rtl");
      document.body.classList.add("font-arabic");
    } else {
      document.documentElement.classList.remove("rtl");
      document.body.classList.remove("font-arabic");
    }
  }, [language, dir, isRTL]);

  const setLanguage = (lang) => {
    if (lang === "en" || lang === "ar") {
      setLanguageState(lang);
    }
  };

  /**
   * Helper function to translate keys using dot notation
   * e.g. t("nav.home") or t("accounts.searchPlaceholder")
   */
  const t = (path, fallback = "") => {
    if (!path) return fallback;
    const parts = path.split(".");
    
    // First attempt current language
    let current = TRANSLATIONS[language];
    for (const part of parts) {
      if (current && typeof current === "object" && part in current) {
        current = current[part];
      } else {
        current = null;
        break;
      }
    }

    if (current && typeof current === "string") {
      return current;
    }

    // Fallback to English
    if (language !== "en") {
      let enCurrent = TRANSLATIONS.en;
      for (const part of parts) {
        if (enCurrent && typeof enCurrent === "object" && part in enCurrent) {
          enCurrent = enCurrent[part];
        } else {
          enCurrent = null;
          break;
        }
      }
      if (enCurrent && typeof enCurrent === "string") {
        return enCurrent;
      }
    }

    return fallback || path;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        isRTL,
        dir,
        t,
        languages: SUPPORTED_LANGUAGES,
        translateCategory: (cat) => translateCategory(cat, language),
        translateRank: (rank) => translateRank(rank, language),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}


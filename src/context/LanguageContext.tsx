"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import en from "../messages/en.json";
import ur from "../messages/ur.json";

export type Language = "en" | "ur";

type TranslationDict = typeof en;

interface LanguageContextType {
  language: Language;
  isRTL: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("language") as Language;
    if (stored && (stored === "en" || stored === "ur")) {
      setLanguageState(stored);
      setIsRTL(stored === "ur");
      document.documentElement.dir = stored === "ur" ? "rtl" : "ltr";
      document.documentElement.lang = stored;
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    setIsRTL(lang === "ur");
    localStorage.setItem("language", lang);
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "ur" : "en");
  }, [language, setLanguage]);

  // Translation helper (supports nested keys like "nav.dashboard")
  const t = useCallback(
    (key: string): string => {
      const dict = (language === "ur" ? ur : en) as Record<string, any>;
      const parts = key.split(".");
      let current: any = dict;
      
      for (const part of parts) {
        if (current && typeof current === "object" && part in current) {
          current = current[part];
        } else {
          return key; // fallback to key itself
        }
      }
      
      return typeof current === "string" ? current : key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, isRTL, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
}

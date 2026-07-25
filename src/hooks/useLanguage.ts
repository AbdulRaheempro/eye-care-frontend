"use client";

import { useTranslation } from "../context/LanguageContext";

export function useLanguage() {
  const { language, isRTL, setLanguage, toggleLanguage } = useTranslation();
  return {
    language,
    isRTL,
    setLanguage,
    toggleLanguage,
  };
}

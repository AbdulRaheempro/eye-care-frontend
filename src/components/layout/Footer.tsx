"use client";

import React from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Footer() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  return (
    <footer className="w-full border-t border-border/40 bg-card/40 backdrop-blur-md py-6 mt-auto">
      <div className={cn(
        "container flex flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-6",
        isRTL && "md:flex-row-reverse"
      )}>
        <div className={cn(
          "flex items-center gap-2 font-bold text-sm tracking-tight",
          isRTL && "flex-row-reverse"
        )}>
          <Activity className="h-5 w-5 text-primary" />
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t("common.appName")}
          </span>
        </div>
        
        <p className="text-center text-xs text-muted-foreground leading-loose">
          {t("common.appName")} – AI-Powered Eye Disease Detection & Doctor Verification System
        </p>

        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {t("common.appName")}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

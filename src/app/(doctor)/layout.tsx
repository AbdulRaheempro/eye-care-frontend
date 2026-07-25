"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import { useTranslation } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, user, isLoading } = useAuth();
  const { language } = useTranslation();
  const router = useRouter();
  const isRTL = language === "ur";

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user?.role !== "doctor") {
        router.replace("/dashboard");
      }
    }
  }, [isAuthenticated, user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "doctor") return null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      
      <div className={cn("flex flex-1", isRTL && "flex-row-reverse")}>
        <Sidebar isOpen={false} />
        
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden min-h-[calc(100vh-8rem)]">
          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}

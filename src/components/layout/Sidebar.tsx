"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { 
  LayoutDashboard, 
  Camera, 
  History, 
  FileText, 
  MessageSquare, 
  Settings as SettingsIcon,
  Shield,
  Activity,
  LogOut,
  Calendar
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { t, language } = useTranslation();
  const { user, logout } = useAuth();

  const isRTL = language === "ur";

  const mainNavItems = [
    {
      title: t("nav.dashboard"),
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: t("nav.scan"),
      href: "/scan",
      icon: Camera,
    },
    {
      title: t("nav.reports"),
      href: "/reports",
      icon: FileText,
    },
    {
      title: t("nav.history"),
      href: "/history",
      icon: History,
    },
    {
      title: t("nav.chat"),
      href: "/chat",
      icon: MessageSquare,
    },
    {
      title: "Appointments", // Using static string as fallback since t() might not have it yet
      href: "/appointments",
      icon: Calendar,
    },
    {
      title: t("nav.settings"),
      href: "/settings",
      icon: SettingsIcon,
    },
  ];

  const adminNavItems = [
    {
      title: t("nav.admin"),
      href: "/admin",
      icon: Shield,
    },
  ];

  const doctorNavItems = [
    {
      title: t("nav.doctor"),
      href: "/doctor",
      icon: Activity,
    },
    {
      title: "Appointments",
      href: "/doctor/appointments",
      icon: Calendar,
    },
  ];

  const renderNavItems = (items: typeof mainNavItems) => {
    return items.map((item) => {
      const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 card-hover",
            isActive
              ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
            isRTL && "flex-row-reverse text-right"
          )}
        >
          <item.icon className="h-4 w-4" />
          <span>{item.title}</span>
        </Link>
      );
    });
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 z-30 flex w-64 flex-col border-r border-border/40 bg-card/60 backdrop-blur-xl transition-all duration-300 md:sticky md:block",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        isRTL ? "right-0 border-l border-r-0" : "left-0",
        "h-[calc(100vh-4rem)] top-16"
      )}
    >
      <div className="flex flex-1 flex-col gap-6 p-4 overflow-y-auto">
        <nav className="flex flex-col gap-1">
          {renderNavItems(mainNavItems)}
        </nav>

        {user?.role === "doctor" && (
          <div className="flex flex-col gap-2">
            <p className={cn("px-3 text-xs font-semibold text-muted-foreground tracking-wider uppercase", isRTL && "text-right")}>
              {t("nav.doctor")}
            </p>
            <nav className="flex flex-col gap-1">
              {renderNavItems(doctorNavItems)}
            </nav>
          </div>
        )}

        {user?.role === "admin" && (
          <div className="flex flex-col gap-2">
            <p className={cn("px-3 text-xs font-semibold text-muted-foreground tracking-wider uppercase", isRTL && "text-right")}>
              {t("nav.admin")}
            </p>
            <nav className="flex flex-col gap-1">
              {renderNavItems(adminNavItems)}
            </nav>
          </div>
        )}

        <div className="mt-auto">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive gap-3 px-3 py-2.5",
              isRTL && "flex-row-reverse text-right"
            )}
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            <span>{t("nav.logout")}</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}

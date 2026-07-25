"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation, Language } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { 
  Bell, 
  Menu, 
  X, 
  Globe, 
  Moon, 
  Sun, 
  User as UserIcon, 
  LogOut, 
  Settings as SettingsIcon,
  Shield,
  Activity,
  Stethoscope
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const { t, language, setLanguage } = useTranslation();
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const theme = localStorage.getItem("theme");
    if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    if (newTheme) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  if (!mounted) return null;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="flex h-16 items-center px-4 md:px-6">
        {user && (
          <Button
            variant="ghost"
            size="icon"
            className="mr-2 md:hidden"
            onClick={onToggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}

        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <Activity className="h-6 w-6 text-primary animate-pulse" />
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {t("common.appName")}
          </span>
        </Link>

        <div className="flex flex-1 items-center justify-end gap-4">
          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Globe className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => changeLanguage("en")} className="flex items-center gap-2">
                <span>🇬🇧</span> English
                {language === "en" && <span className="ml-auto text-primary">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeLanguage("ur")} className="flex items-center gap-2">
                <span>🇵🇰</span> اردو
                {language === "ur" && <span className="ml-auto text-primary">✓</span>}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleTheme}>
            {isDarkMode ? <Sun className="h-4 w-4 text-warning" /> : <Moon className="h-4 w-4 text-primary" />}
          </Button>

          {user && (
            <>
              {/* Quick Portal Switch Badge */}
              {user.role === "doctor" ? (
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex items-center gap-1.5 border-primary/40 bg-primary/10 text-primary hover:bg-primary/20">
                  <Link href="/doctor">
                    <Stethoscope className="h-4 w-4" />
                    <span>Doctor Portal</span>
                  </Link>
                </Button>
              ) : user.role === "admin" ? (
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex items-center gap-1.5 border-accent/40 bg-accent/10 text-accent hover:bg-accent/20">
                  <Link href="/admin">
                    <Shield className="h-4 w-4" />
                    <span>Admin Portal</span>
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex items-center gap-1.5 border-border/40 hover:bg-muted/50">
                  <Link href="/dashboard">
                    <Activity className="h-4 w-4 text-primary" />
                    <span>Patient Portal</span>
                  </Link>
                </Button>
              )}

              {/* Notifications Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-9 w-9">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 justify-center rounded-full bg-destructive text-destructive-foreground px-1 text-[10px]">
                        {unreadCount}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel className="font-semibold text-sm">
                    {t("nav.notifications")}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        No notifications
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <DropdownMenuItem
                          key={notif.id}
                          className="flex flex-col items-start p-3 gap-1 border-b border-border/30 last:border-0 cursor-pointer hover:bg-muted"
                          onClick={() => {
                            markAsRead(notif.id);
                            if (notif.link) {
                              router.push(notif.link);
                            }
                          }}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="font-medium text-xs text-foreground">
                              {notif.title}
                            </span>
                            {!notif.read && (
                              <span className="h-2 w-2 rounded-full bg-primary" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground text-left line-clamp-2">
                            {notif.message}
                          </p>
                          <span className="text-[10px] text-muted-foreground mt-1">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </span>
                        </DropdownMenuItem>
                      ))
                    )}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.avatar_url || ""} alt={user.full_name || ""} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {(user.full_name || user.email || "E").charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.full_name || "User"}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center w-full">
                      <UserIcon className="mr-2 h-4 w-4" />
                      <span>{t("nav.profile")}</span>
                    </Link>
                  </DropdownMenuItem>
                  {user.role === "doctor" && (
                    <DropdownMenuItem asChild>
                      <Link href="/doctor" className="flex items-center w-full">
                        <Activity className="mr-2 h-4 w-4" />
                        <span>{t("nav.doctor")}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="flex items-center w-full">
                        <Shield className="mr-2 h-4 w-4" />
                        <span>{t("nav.admin")}</span>
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive flex items-center">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t("nav.logout")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {!user && (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex items-center gap-1">
                <Link href="/login?portal=patient">
                  <UserIcon className="h-4 w-4 text-primary" />
                  <span>Patient Portal</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex items-center gap-1 border-primary/40 bg-primary/10 text-primary hover:bg-primary/20">
                <Link href="/login?portal=doctor">
                  <Stethoscope className="h-4 w-4" />
                  <span>Doctor Portal</span>
                </Link>
              </Button>
              <Button asChild size="sm" className="gradient-primary text-white font-semibold shadow-md">
                <Link href="/register">{t("nav.register")}</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

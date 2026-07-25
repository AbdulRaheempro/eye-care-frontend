"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { Activity, Mail, Lock, User, Phone, Calendar, AlertCircle, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

function RegisterForm() {
  const { t, language, setLanguage } = useTranslation();
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRTL = language === "ur";

  const [portal, setPortal] = useState<"patient" | "doctor">(
    searchParams.get("portal") === "doctor" ? "doctor" : "patient"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("portal") === "doctor") {
      setPortal("doctor");
    } else if (searchParams.get("portal") === "patient") {
      setPortal("patient");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register({
        email,
        password,
        full_name: fullName,
        phone,
        age: parseInt(age) || undefined,
        gender,
        role: portal,
      } as any);
    } catch (err: any) {
      if (err?.message?.includes("Network Error") || err?.message?.includes("Failed to fetch")) {
        setError("Unable to connect to server. Please ensure your backend is running and your Supabase project is unpaused in your dashboard.");
      } else {
        setError(err.response?.data?.detail || err.message || t("auth.registerError"));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 gradient-mesh-dark relative">
      <div className="absolute top-4 right-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="h-9 w-9 bg-background/50 backdrop-blur">
              <span className="text-sm">🌍</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLanguage("en")} className="flex items-center gap-2">
              <span>🇬🇧</span> English
              {language === "en" && <span className="ml-auto text-primary">✓</span>}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage("ur")} className="flex items-center gap-2">
              <span>🇵🇰</span> اردو
              {language === "ur" && <span className="ml-auto text-primary">✓</span>}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <div className="flex flex-col items-center mb-6 gap-2">
          <Link href="/" className="flex items-center gap-2 font-bold text-2xl tracking-tight">
            <Activity className="h-7 w-7 text-primary animate-pulse" />
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {t("common.appName")}
            </span>
          </Link>
          <p className="text-xs text-muted-foreground">{t("common.tagline")}</p>
        </div>

        <Card className="glass border-border/30 shadow-2xl">
          <CardHeader className="space-y-3">
            <div className="grid grid-cols-2 p-1 bg-muted/40 rounded-xl border border-border/40">
              <button
                type="button"
                onClick={() => setPortal("patient")}
                className={cn(
                  "py-2 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5",
                  portal === "patient"
                    ? "bg-primary text-white shadow-md"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <User className="h-3.5 w-3.5" />
                <span>Patient Portal</span>
              </button>
              <button
                type="button"
                onClick={() => setPortal("doctor")}
                className={cn(
                  "py-2 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5",
                  portal === "doctor"
                    ? "bg-primary text-white shadow-md"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Stethoscope className="h-3.5 w-3.5" />
                <span>Doctor Portal</span>
              </button>
            </div>

            <CardTitle className={cn("text-2xl font-bold text-center", isRTL && "font-urdu")}>
              {portal === "doctor" ? "Doctor / Specialist Registration" : "Patient Portal Registration"}
            </CardTitle>
            <CardDescription className="text-center text-xs">
              {portal === "doctor"
                ? "Create your ophthalmologist account to verify AI screening reports and review eye fundus images."
                : "Create your account to upload retinal fundus scans, get instant AI screening, and receive verified reports."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className={cn(
                  "flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20",
                  isRTL && "flex-row-reverse text-right"
                )}>
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                    {portal === "doctor" ? "Doctor Full Name" : t("auth.fullName")}
                  </Label>
                  <div className="relative">
                    <User className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
                    <Input
                      id="fullName"
                      placeholder={portal === "doctor" ? "Dr. Sarah Khan" : "John Doe"}
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={cn(isRTL ? "pr-10 text-right" : "pl-10")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                    {t("auth.email")}
                  </Label>
                  <div className="relative">
                    <Mail className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={cn(isRTL ? "pr-10 text-right" : "pl-10")}
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="phone" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                    {t("auth.phone")}
                  </Label>
                  <div className="relative">
                    <Phone className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
                    <Input
                      id="phone"
                      placeholder="+92 300..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={cn(isRTL ? "pr-10 text-right" : "pl-10")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                    {t("auth.age")}
                  </Label>
                  <div className="relative">
                    <Calendar className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
                    <Input
                      id="age"
                      type="number"
                      placeholder="e.g. 35"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className={cn(isRTL ? "pr-10 text-right" : "pl-10")}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                    {t("auth.gender")}
                  </Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger id="gender" className={cn(isRTL && "text-right flex-row-reverse")}>
                      <SelectValue placeholder={t("auth.selectGender")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">{t("auth.male")}</SelectItem>
                      <SelectItem value="female">{t("auth.female")}</SelectItem>
                      <SelectItem value="other">{t("auth.other")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className={cn("text-sm font-medium", isRTL && "block text-right")}>
                  {t("auth.password")}
                </Label>
                <div className="relative">
                  <Lock className={cn("absolute top-3 h-4 w-4 text-muted-foreground", isRTL ? "right-3" : "left-3")} />
                  <Input
                    id="password"
                    type="password"
                    required
                    placeholder="Min 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(isRTL ? "pr-10 text-right" : "pl-10")}
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full mt-4 gradient-primary text-white font-semibold shadow-lg shadow-primary/20"
              >
                {loading ? t("common.loading") : `Create ${portal === "doctor" ? "Doctor" : "Patient"} Account`}
              </Button>
            </form>
          </CardContent>
          <CardFooter className={cn("flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground pt-2 border-t border-border/20")}>
            <div className="flex items-center gap-1">
              <span>Already have an account?</span>
              <Link href={`/login?portal=${portal}`} className="text-primary hover:underline font-semibold">
                Sign in to {portal === "doctor" ? "Doctor" : "Patient"} Portal →
              </Link>
            </div>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}

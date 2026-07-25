"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { createClient } from "@/lib/supabase/client";
import { Activity, Mail, AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      const supabase = createClient();
      const redirectToUrl = `${window.location.origin}/reset-password`;
      
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectToUrl,
      });

      if (resetError) {
        throw resetError;
      }

      setSuccess(true);
    } catch (err: any) {
      if (err?.message?.includes("Failed to fetch") || err?.message?.includes("NetworkError")) {
        setError("Unable to connect to Supabase (Failed to fetch). Your Supabase project is paused or sleeping. Please visit https://app.supabase.com and click 'Restore / Unpause' on your project.");
      } else {
        setError(err.message || "Failed to send reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 gradient-mesh-dark">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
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
          <CardHeader className="space-y-1">
            <CardTitle className={cn("text-2xl font-bold text-center", isRTL && "font-urdu")}>
              Reset Password
            </CardTitle>
            <CardDescription className="text-center">
              Enter your email to receive a password reset link
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="space-y-4 text-center py-4">
                <div className="flex justify-center">
                  <CheckCircle className="h-12 w-12 text-secondary animate-bounce" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-lg text-foreground">Email Sent Successfully</h3>
                  <p className="text-sm text-muted-foreground">
                    We've sent a password reset link to <strong className="text-foreground">{email}</strong>. Please check your inbox and spam folder.
                  </p>
                </div>
              </div>
            ) : (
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

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 gradient-primary text-white font-semibold shadow-lg shadow-primary/20"
                >
                  {loading ? t("common.loading") : "Send Reset Link"}
                </Button>
              </form>
            )}
          </CardContent>
          <CardFooter className="flex items-center justify-center">
            <Link 
              href="/login" 
              className={cn("text-sm text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors", isRTL && "flex-row-reverse")}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Sign In</span>
            </Link>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}

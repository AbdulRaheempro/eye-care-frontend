"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { authAPI } from "@/lib/api";
import { 
  Settings, 
  User, 
  Lock, 
  Save, 
  AlertCircle, 
  CheckCircle,
  Activity,
  Phone,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { t, language } = useTranslation();
  const { user, setUser } = useAuth();
  const isRTL = language === "ur";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone((user as any).phone || "");
      setAge((user as any).age?.toString() || "");
      setGender((user as any).gender || "");
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      await authAPI.updateProfile({
        full_name: fullName,
        phone,
        age: parseInt(age) || undefined,
        gender,
      });
      
      if (user) {
        setUser({
          ...user,
          full_name: fullName,
          phone,
          age: parseInt(age) || undefined,
          gender,
        } as any);
      }
      setSuccess("Profile updated successfully.");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update profile settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 space-y-6">
      <div className={cn(isRTL && "text-right")}>
        <h1 className="text-3xl font-extrabold tracking-tight">Account Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your personal information and contact preferences.
        </p>
      </div>

      <Card className="glass border-border/30 shadow-lg">
        <CardHeader className={cn(isRTL && "text-right")}>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <span>Profile Details</span>
          </CardTitle>
          <CardDescription>Update your personal medical profile settings</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            {error && (
              <div className={cn(
                "flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20",
                isRTL && "flex-row-reverse text-right"
              )}>
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className={cn(
                "flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 text-emerald-600 text-sm border border-emerald-500/20",
                isRTL && "flex-row-reverse text-right"
              )}>
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName" className={cn(isRTL && "block text-right")}>{t("auth.fullName")}</Label>
                <Input
                  id="fullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={cn(isRTL && "text-right")}
                />
              </div>

              <div className="space-y-2">
                <Label className={cn(isRTL && "block text-right")}>{t("auth.email")}</Label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className={cn("bg-muted/30 cursor-not-allowed", isRTL && "text-right")}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone" className={cn(isRTL && "block text-right")}>Phone Number</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={cn(isRTL && "text-right")}
                />
              </div>

              <div className="grid gap-2 grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="age" className={cn(isRTL && "block text-right")}>Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className={cn(isRTL && "text-right")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender" className={cn(isRTL && "block text-right")}>Gender</Label>
                  <Select value={gender} onValueChange={setGender}>
                    <SelectTrigger id="gender">
                      <SelectValue placeholder="Gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="gradient-primary text-white font-semibold shadow-lg shadow-primary/20 gap-2 h-10 px-6 mt-2"
            >
              <Save className="h-4 w-4" />
              <span>Save Changes</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

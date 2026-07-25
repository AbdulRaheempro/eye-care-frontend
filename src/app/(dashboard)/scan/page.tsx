"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { useTranslation } from "@/context/LanguageContext";
import { useAuthStore } from "@/stores/authStore";
import { scanAPI } from "@/lib/api";
import { Camera, Upload, AlertCircle, RefreshCw, Sparkles, Image as ImageIcon, ShieldCheck, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function ScanPage() {
  const { t, language } = useTranslation();
  const { user } = useAuthStore();
  const router = useRouter();
  const isRTL = language === "ur";

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [patientAge, setPatientAge] = useState<string>("");
  const [patientGender, setPatientGender] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.age && !patientAge) {
      setPatientAge(user.age.toString());
    }
    if (user?.gender && !patientGender) {
      setPatientGender(user.gender);
    }
  }, [user]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File size exceeds 10 MB limit.");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpeg", ".jpg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
  });

  const handleClear = () => {
    setImageFile(null);
    setImagePreview(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    setError(null);
    setLoading(true);

    try {
      const response = await scanAPI.upload(
        imageFile,
        patientAge ? parseInt(patientAge) : undefined,
        patientGender || undefined
      );
      const { scan_id } = response.data;
      router.push(`/scan/${scan_id}`);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "AI model prediction failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <Card className="glass border-border/30 shadow-xl overflow-hidden relative">
        {/* Scanning line animation overlay when loading */}
        {loading && <div className="absolute inset-0 bg-primary/5 z-20 scan-line" />}

        <CardHeader className={cn(isRTL && "text-right")}>
          <CardTitle className="flex items-center gap-2 text-2xl font-bold justify-center sm:justify-start">
            <Sparkles className="h-6 w-6 text-primary animate-pulse" />
            <span>Analyze Retinal Image</span>
          </CardTitle>
          <CardDescription>
            Upload a retinal fundus image (JPEG, PNG, WebP) to detect potential eye diseases using our advanced AI diagnostics.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <div className={cn(
              "flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20",
              isRTL && "flex-row-reverse text-right"
            )}>
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Patient Details Before Scanning */}
          <div className="grid gap-4 sm:grid-cols-2 bg-muted/20 p-4 rounded-xl border border-border/40">
            <div className="space-y-1.5">
              <Label htmlFor="patientAge" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Patient Age
              </Label>
              <Input
                id="patientAge"
                type="number"
                placeholder="e.g. 45"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
                className="bg-background/80 h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="patientGender" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Patient Gender
              </Label>
              <Select value={patientGender} onValueChange={setPatientGender}>
                <SelectTrigger id="patientGender" className="bg-background/80 h-9">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!imagePreview ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div
                  {...getRootProps()}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[300px]",
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-border/60 hover:border-primary/50 hover:bg-muted/30"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="p-4 rounded-full bg-primary/10 text-primary mb-4 floating">
                    <Upload className="h-8 w-8" />
                </div>
                <h3 className="font-bold text-lg mb-1">
                  {isDragActive ? "Drop the image here" : "Drag & drop eye image"}
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
                  Support JPG, JPEG, PNG, WEBP files up to 10 MB. Please ensure the retinal fundus area is clear and centered.
                </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative aspect-square w-full max-w-[320px] overflow-hidden rounded-xl border border-border/50 bg-muted/20 shadow-lg">
                  <img
                    src={imagePreview}
                    alt="Retinal Preview"
                    className="h-full w-full object-cover"
                  />
                  {loading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white font-medium text-sm gap-2 z-10 backdrop-blur-[2px]">
                      <RefreshCw className="h-5 w-5 animate-spin text-primary" />
                      <span>Running AI Diagnostics...</span>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 w-full justify-center">
                  <Button
                    variant="outline"
                    onClick={handleClear}
                    disabled={loading}
                    className="h-10 px-4"
                  >
                    Remove Image
                  </Button>
                  <Button
                    onClick={handleAnalyze}
                    disabled={loading || !imageFile}
                    className="gradient-primary text-white font-semibold shadow-lg shadow-primary/20 h-10 px-6"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </span>
                    ) : (
                      "Analyze Eye"
                    )}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
        <CardFooter className="bg-muted/10 border-t border-border/20 py-4 px-6 flex justify-between items-center text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-secondary" />
            <span>Secure & HIPAA-Compliant</span>
          </div>
          <span>Free AI Assessment</span>
        </CardFooter>
      </Card>
    </div>
  );
}

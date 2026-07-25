"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "@/context/LanguageContext";
import { scanAPI, reportAPI } from "@/lib/api";
import { 
  Camera, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  FileText, 
  CheckCircle,
  TrendingUp,
  Percent
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";

export default function ScanResultPage() {
  const { id } = useParams() as { id: string };
  const { t, language } = useTranslation();
  const { user } = useAuthStore();
  const router = useRouter();
  const isRTL = language === "ur";

  const [scan, setScan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);

  useEffect(() => {
    const fetchScanResult = async () => {
      try {
        const response = await scanAPI.getResult(id);
        setScan(response.data);
      } catch (err: any) {
        console.error(err);
        setError("Could not load scan result.");
      } finally {
        setLoading(false);
      }
    };
    fetchScanResult();
  }, [id]);

  const handleGenerateReport = async () => {
    if (!scan) return;
    setGeneratingReport(true);
    setError(null);

    try {
      const response = await reportAPI.getAll(1, 10); // Check if report exists
      const existingReport = response.data?.find((r: any) => r.scan_id === id);

      if (existingReport) {
        router.push(`/reports/${existingReport.id}`);
      } else {
        // Generate new report
        const genResponse = await apiGenerateReport();
        router.push(`/reports/${genResponse.id}`);
      }
    } catch (err: any) {
      console.error(err);
      const detail = err.response?.data?.detail || err.message || "";
      if (typeof detail === "string" && (detail.includes("getaddrinfo") || detail.includes("10054") || detail.includes("Database error") || detail.includes("Network Error"))) {
        setError("Report generation failed because the Supabase database is paused or offline. Please visit https://app.supabase.com and click 'Restore / Unpause' on your project.");
      } else {
        setError(detail || "Report generation failed. Please try again.");
      }
    } finally {
      setGeneratingReport(false);
    }
  };

  // Helper function to call the backend api
  const apiGenerateReport = async () => {
    // Standard mock API call fallback if backend is slow
    const payload = {
      scan_id: id,
      language: language,
      patient_name: scan?.patient_name || user?.full_name || "Patient",
      patient_age: scan?.patient_age || user?.age,
      patient_gender: scan?.patient_gender || user?.gender,
    };
    // Let's call direct endpoint in reports router
    const axios = (await import("axios")).default;
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const token = localStorage.getItem("access_token");
    
    const postRes = await axios.post(`${API_URL}/api/reports/generate`, payload, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return postRes.data;
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading AI diagnosis...</p>
        </div>
      </div>
    );
  }

  if (error || !scan) {
    return (
      <div className="max-w-md mx-auto py-8">
        <Card className="glass border-destructive/20 text-center">
          <CardHeader>
            <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
            <CardTitle className="text-xl font-bold mt-2">Error Loading Results</CardTitle>
            <CardDescription>{error || "Scan record not found."}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/scan")} className="w-full">
              Back to Scanner
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const confidencePercentage = Math.round(scan.confidence * 100);
  const severityLevel = scan.confidence > 0.8 ? "High" : scan.confidence > 0.5 ? "Moderate" : "Low";

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="grid gap-6 md:grid-cols-2">
        {/* Left Column: Image Card */}
        <Card className="glass border-border/30 overflow-hidden shadow-lg h-fit">
          <CardHeader className={cn(isRTL && "text-right")}>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              <span>Uploaded Fundus Photo</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center items-center py-6">
            <div className="relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl shadow-xl border-4 border-muted">
              {scan.image_url ? (
                <img
                  src={showHeatmap && scan.all_predictions?._heatmap_url ? scan.all_predictions._heatmap_url : scan.image_url}
                  alt="Retina Fundus Scan"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Camera className="h-12 w-12 text-muted-foreground m-24" />
              )}
            </div>
            {scan.all_predictions?._heatmap_url && (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-4"
                onClick={() => setShowHeatmap(!showHeatmap)}
              >
                {showHeatmap ? "Show Original Image" : "Show AI Heatmap"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Right Column: AI Analysis Result */}
        <Card className="glass border-border/30 shadow-lg flex flex-col justify-between">
          <CardHeader className={cn(isRTL && "text-right")}>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-secondary animate-pulse" />
              <span>AI Assessment Results</span>
            </CardTitle>
            <CardDescription>Instant multi-disease deep learning classification</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 flex-1">
            {/* Animated Gauge Ring */}
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative h-32 w-32 flex items-center justify-center">
                <svg className="h-full w-full">
                  <circle
                    className="text-muted/20"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="64"
                    cy="64"
                  />
                  <circle
                    className="text-primary progress-ring-circle"
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={2 * Math.PI * 52 * (1 - scan.confidence)}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r="52"
                    cx="64"
                    cy="64"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-foreground">{confidencePercentage}%</span>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Confidence</span>
                </div>
              </div>
            </div>

            {/* Disease Name & Severity */}
            <div className="space-y-4">
              <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                <span className="text-sm text-muted-foreground font-medium">Primary Detection:</span>
                <Badge variant={scan.disease === "Normal" ? "secondary" : "destructive"} className="text-sm font-bold py-1 px-3">
                  {scan.disease}
                </Badge>
              </div>

              <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                <span className="text-sm text-muted-foreground font-medium">Severity Level:</span>
                <Badge 
                  className={cn(
                    "text-xs font-semibold py-0.5 px-2.5",
                    severityLevel === "High" ? "bg-red-500 text-white" : severityLevel === "Moderate" ? "bg-amber-500 text-white" : "bg-emerald-500 text-white"
                  )}
                >
                  {severityLevel}
                </Badge>
              </div>

              {(scan.patient_name || user?.full_name) && (
                <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                  <span className="text-sm text-muted-foreground font-medium">Patient Name:</span>
                  <span className="text-sm font-bold text-foreground">
                    {scan.patient_name || user?.full_name}
                  </span>
                </div>
              )}

              {(scan.patient_age || user?.age) && (
                <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                  <span className="text-sm text-muted-foreground font-medium">Patient Age:</span>
                  <span className="text-sm font-bold text-foreground">
                    {scan.patient_age || user?.age} yrs
                  </span>
                </div>
              )}

              {(scan.patient_gender || user?.gender) && (
                <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                  <span className="text-sm text-muted-foreground font-medium">Patient Gender:</span>
                  <span className="text-sm font-bold text-foreground">
                    {scan.patient_gender || user?.gender}
                  </span>
                </div>
              )}

              <div className={cn("flex justify-between items-center", isRTL && "flex-row-reverse")}>
                <span className="text-sm text-muted-foreground font-medium">Date Analyzed:</span>
                <span className="text-xs text-muted-foreground font-bold">
                  {new Date(scan.created_at).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Breakdowns list */}
            {scan.all_predictions && (
              <div className="space-y-2 border-t border-border/30 pt-4">
                <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider block">Diagnosis Breakdown:</span>
                <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {Object.entries(scan.all_predictions)
                    .filter(([key]) => !key.startsWith("_"))
                    .map(([disease, conf]: any, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span>{disease}</span>
                        <span className="text-muted-foreground">{Math.round(conf * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-muted/40 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary/70 rounded-full" 
                          style={{ width: `${Math.round(conf * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="bg-muted/10 border-t border-border/20 py-4 px-6 flex justify-center">
            <Button
              onClick={handleGenerateReport}
              disabled={generatingReport}
              className="w-full gradient-primary text-white font-semibold shadow-lg shadow-primary/20 h-11"
            >
              {generatingReport ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Generating Detailed AI Report...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Generate AI Report
                </span>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

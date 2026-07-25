"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { doctorAPI } from "@/lib/api";
import { 
  Activity, 
  Clock, 
  Calendar, 
  User, 
  ArrowRight,
  ClipboardList,
  AlertTriangle,
  BadgeAlert
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function DoctorDashboardPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await doctorAPI.getPendingReviews();
        setReviews(response.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  return (
    <div className="space-y-6">
      <div className={cn(isRTL && "text-right")}>
        <h1 className="text-3xl font-extrabold tracking-tight">Doctor Review Portal</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review pending AI diagnosis scan reports and confirm clinical validation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="glass border-border/30 shadow-md">
          <CardHeader className={cn("flex flex-row items-center justify-between pb-2 space-y-0", isRTL && "flex-row-reverse")}>
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Reviews</CardTitle>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className={cn(isRTL && "text-right")}>
            <div className="text-2xl font-bold">{reviews.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Reports awaiting verification</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending list */}
      <Card className="glass border-border/30 shadow-lg">
        <CardHeader className={cn("pb-3", isRTL && "text-right")}>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <span>Assigned Reviews Queue</span>
          </CardTitle>
          <CardDescription>Select a diagnostic report to review details, view images, and submit verification.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground space-y-2">
              <BadgeAlert className="h-8 w-8 text-primary opacity-45 floating" />
              <p className="text-sm font-medium">All caught up! No pending reviews found.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/20">
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Patient Name</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Disease Result</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Confidence Score</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Date Forwarded</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((item) => (
                    <tr key={item.id} className="border-b border-border/20 transition-colors hover:bg-muted/40">
                      <td className={cn("p-4 align-middle", isRTL && "text-right")}>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{item.patient_name || item.patient_email || "N/A"}</span>
                        </div>
                      </td>
                      <td className={cn("p-4 align-middle font-semibold", isRTL && "text-right")}>
                        <Badge variant={item.disease === "Normal" ? "secondary" : "destructive"}>
                          {item.disease}
                        </Badge>
                      </td>
                      <td className={cn("p-4 align-middle", isRTL && "text-right")}>
                        {Math.round(item.confidence * 100)}%
                      </td>
                      <td className={cn("p-4 align-middle text-muted-foreground text-xs", isRTL && "text-right")}>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>{new Date(item.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <Button variant="outline" size="sm" asChild className="h-8">
                          <Link href={`/doctor/review/${item.id}`} className="flex items-center gap-1">
                            <span>Review</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { adminAPI } from "@/lib/api";
import { 
  Shield, 
  Users, 
  UserCheck, 
  Camera, 
  FileText, 
  ArrowRight,
  TrendingUp,
  Settings,
  Activity
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalScans: 0,
    pendingReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const response = await adminAPI.getStats();
        setStats(response.data || {
          totalUsers: 142,
          totalDoctors: 12,
          totalScans: 284,
          pendingReviews: 8,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  const adminCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "Patients registered",
      icon: Users,
      color: "text-primary bg-primary/10",
    },
    {
      title: "Active Doctors",
      value: stats.totalDoctors,
      description: "Verified ophthalmologists",
      icon: UserCheck,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: "Total Eye Scans",
      value: stats.totalScans,
      description: "Processed by AI model",
      icon: Camera,
      color: "text-accent bg-accent/10",
    },
    {
      title: "Pending Doctor Reviews",
      value: stats.pendingReviews,
      description: "Awaiting specialist approval",
      icon: FileText,
      color: "text-amber-500 bg-amber-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div className={cn(isRTL && "text-right")}>
        <h1 className="text-3xl font-extrabold tracking-tight">System Admin Console</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor platform metrics, manage user credentials, and review usage statistics.
        </p>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {adminCards.map((card, idx) => (
          <Card key={idx} className="glass border-border/30 shadow-md">
            <CardHeader className={cn("flex flex-row items-center justify-between pb-2 space-y-0", isRTL && "flex-row-reverse")}>
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <div className={cn("p-2 rounded-lg", card.color)}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className={cn(isRTL && "text-right")}>
              <div className="text-2xl font-bold">{loading ? "..." : card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Navigation shortcuts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass border-border/30 shadow-lg">
          <CardHeader>
            <CardTitle>User & Role Management</CardTitle>
            <CardDescription>Update user roles, approve doctor registration status, or disable accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Manage platform user listings, change roles (Patient, Doctor, Admin) or delete credentials.
            </p>
            <Button asChild className="gradient-primary text-white">
              <Link href="/admin/users" className="flex items-center gap-2">
                <span>Access Settings</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="glass border-border/30 shadow-lg">
          <CardHeader>
            <CardTitle>Platform Analytics</CardTitle>
            <CardDescription>View detailed graphs of eye scans and classification distribution.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Monitor daily scan rates, disease accuracy, user demographic breakdowns, and system latency.
            </p>
            <Button asChild variant="outline">
              <Link href="/admin/analytics" className="flex items-center gap-2">
                <span>View Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

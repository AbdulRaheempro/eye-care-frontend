"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useTranslation } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { scanAPI, reportAPI } from "@/lib/api";
import { 
  Activity, 
  Camera, 
  FileText, 
  UserCheck, 
  TrendingUp, 
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertTriangle
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { t, language } = useTranslation();
  const { user } = useAuth();
  const isRTL = language === "ur";

  const [stats, setStats] = useState({
    totalScans: 0,
    latestScan: null as any,
    reportsGenerated: 0,
    doctorReviews: 0,
  });
  const [history, setHistory] = useState<any[]>([]);
  const [recentReviews, setRecentReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [scansRes, reportsRes] = await Promise.all([
          scanAPI.getHistory(1, 5),
          reportAPI.getAll(1, 5)
        ]);

        const scans = scansRes.data || [];
        const reports = reportsRes.data || [];

        setHistory(scans);
        
        // Find recent reviewed reports
        const reviewedReports = reports.filter((r: any) => r.status === "approved" || r.status === "rejected" || r.status === "follow_up");
        setRecentReviews(reviewedReports.slice(0, 3));

        setStats({
          totalScans: scans.length,
          latestScan: scans[0] || null,
          reportsGenerated: reports.length,
          doctorReviews: reviewedReports.length,
        });
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const chartData = [
    { name: "Mon", scans: 2 },
    { name: "Tue", scans: 4 },
    { name: "Wed", scans: 3 },
    { name: "Thu", scans: 7 },
    { name: "Fri", scans: 5 },
    { name: "Sat", scans: 8 },
    { name: "Sun", scans: 6 },
  ];

  const pieData = [
    { name: "Normal", value: 40, color: "#14B8A6" },
    { name: "Glaucoma", value: 25, color: "#0EA5E9" },
    { name: "Cataract", value: 20, color: "#6366F1" },
    { name: "Diabetic Retinopathy", value: 15, color: "#EF4444" },
  ];

  const statCards = [
    {
      title: t("dashboard.totalScans") || "Total Scans",
      value: stats.totalScans,
      description: "Eye scans analyzed",
      icon: Camera,
      color: "text-primary bg-primary/10",
    },
    {
      title: t("dashboard.reportsGenerated") || "Reports Generated",
      value: stats.reportsGenerated,
      description: "AI diagnosis documents",
      icon: FileText,
      color: "text-secondary bg-secondary/10",
    },
    {
      title: t("dashboard.doctorReviews") || "Approved Reports",
      value: stats.doctorReviews,
      description: "Verified by experts",
      icon: UserCheck,
      color: "text-accent bg-accent/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className={cn(
        "flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 glass rounded-2xl border-border/30",
        isRTL && "md:flex-row-reverse"
      )}>
        <div className={cn(isRTL && "text-right")}>
          <h1 className="text-2xl font-bold tracking-tight">
            {t("dashboard.welcome") || "Welcome back"}, {user?.full_name || "User"}!
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Analyze your eye scans and track medical verification in real-time.
          </p>
        </div>
        <Button asChild className="gradient-primary text-white shrink-0 shadow-lg shadow-primary/20">
          <Link href="/scan" className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            <span>{t("dashboard.newScan") || "New Scan"}</span>
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card, idx) => (
          <Card key={idx} className="glass border-border/30 shadow-md">
            <CardHeader className={cn("flex flex-row items-center justify-between pb-2 space-y-0", isRTL && "flex-row-reverse")}>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={cn("p-2 rounded-lg", card.color)}>
                <card.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className={cn(isRTL && "text-right")}>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Visual Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Weekly Area Chart */}
        <Card className="glass border-border/30 col-span-2 shadow-md">
          <CardHeader className={cn(isRTL && "text-right")}>
            <CardTitle>Activity Overview</CardTitle>
            <CardDescription>Visual trend of eye scans processed this week</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="scansColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="scans" stroke="#0EA5E9" strokeWidth={2} fillOpacity={1} fill="url(#scansColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Disease Distribution Pie Chart */}
        <Card className="glass border-border/30 shadow-md">
          <CardHeader className={cn(isRTL && "text-right")}>
            <CardTitle>Disease Distribution</CardTitle>
            <CardDescription>Breakdown of AI predictions</CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex flex-col justify-center items-center">
            <div className="w-full h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full text-xs mt-2">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1.5 justify-center">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-muted-foreground truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent scans history table */}
      <Card className="glass border-border/30 shadow-md">
        <CardHeader className={cn("flex flex-row items-center justify-between pb-3", isRTL && "flex-row-reverse")}>
          <div className={cn(isRTL && "text-right")}>
            <CardTitle>{t("dashboard.recentScans") || "Recent Scans"}</CardTitle>
            <CardDescription>History of your latest eye scan assessments</CardDescription>
          </div>
          <Button variant="ghost" asChild className="text-primary hover:text-primary/80">
            <Link href="/history" className="flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <Camera className="h-8 w-8 mb-2 opacity-45 text-primary" />
              <p className="text-sm">No scans processed yet</p>
              <Button asChild variant="link" className="mt-2 text-primary">
                <Link href="/scan">Run your first analysis</Link>
              </Button>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className={cn("border-b border-border/50 transition-colors hover:bg-muted/50", isRTL && "flex-row-reverse")}>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Image</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Disease</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Confidence</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Date</th>
                    <th className={cn("h-10 px-4 text-left align-middle font-medium text-muted-foreground", isRTL && "text-right")}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((scan) => (
                    <tr key={scan.id} className="border-b border-border/30 transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle">
                        <div className="relative h-10 w-10 overflow-hidden rounded-md border border-border bg-muted">
                          {scan.image_url ? (
                            <img src={scan.image_url} alt="Eye" className="object-cover h-full w-full" />
                          ) : (
                            <Camera className="h-4 w-4 m-3 text-muted-foreground" />
                          )}
                        </div>
                      </td>
                      <td className={cn("p-4 align-middle font-medium", isRTL && "text-right")}>
                        <Badge variant={scan.disease === "Normal" ? "secondary" : "destructive"}>
                          {scan.disease}
                        </Badge>
                      </td>
                      <td className={cn("p-4 align-middle", isRTL && "text-right")}>
                        {Math.round(scan.confidence * 100)}%
                      </td>
                      <td className={cn("p-4 align-middle text-muted-foreground text-xs", isRTL && "text-right")}>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(scan.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="p-4 align-middle">
                        <Button variant="outline" size="sm" asChild className="h-8">
                          <Link href={`/scan/${scan.id}`}>View Result</Link>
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
      
      {/* Recent Doctor Reviews */}
      {recentReviews.length > 0 && (
        <Card className="glass border-emerald-500/20 shadow-md">
          <CardHeader className={cn("flex flex-row items-center justify-between pb-3", isRTL && "flex-row-reverse")}>
            <div className={cn(isRTL && "text-right")}>
              <CardTitle className="text-emerald-500 flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                {isRTL ? "حالیہ طبی جائزے" : "Recent Clinical Reviews"}
              </CardTitle>
              <CardDescription>{isRTL ? "ڈاکٹر کی جانب سے تصدیق شدہ رپورٹس" : "Latest feedback from your ophthalmologist"}</CardDescription>
            </div>
            <Button variant="ghost" asChild className="text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10">
              <Link href="/reports" className="flex items-center gap-1">
                <span>View All</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3">
            {recentReviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors">
                <div className={cn("flex justify-between items-center mb-2", isRTL && "flex-row-reverse")}>
                  <Badge variant={rev.status === "approved" ? "default" : "destructive"} className={rev.status === "approved" ? "bg-emerald-500 text-white" : ""}>
                    {rev.status.toUpperCase()}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{new Date(rev.created_at).toLocaleDateString()}</span>
                </div>
                <div className={cn(isRTL && "text-right font-urdu")}>
                  <span className="text-xs text-muted-foreground block mb-1">
                    {isRTL ? "طبی رائے:" : "Doctor Notes:"}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed line-clamp-2">
                    {rev.doctor_review || "Clinically verified."}
                  </p>
                </div>
                <Button variant="link" asChild className={cn("p-0 h-auto mt-2 text-emerald-500", isRTL && "w-full text-left")} >
                  <Link href={`/reports/${rev.id}`}>
                    {isRTL ? "مکمل رپورٹ دیکھیں" : "Read Full Report"}
                  </Link>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

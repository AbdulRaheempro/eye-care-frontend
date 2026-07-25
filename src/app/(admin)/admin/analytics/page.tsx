"use client";

import React, { useState, useEffect } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { adminAPI } from "@/lib/api";
import { 
  TrendingUp, 
  Calendar, 
  BarChart2, 
  Users, 
  Activity,
  ArrowLeft,
  Sparkles,
  PieChart as PieIcon
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Legend,
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { cn } from "@/lib/utils";

export default function AdminAnalyticsPage() {
  const { t, language } = useTranslation();
  const router = useRouter();
  const isRTL = language === "ur";

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const scanVolumeData = [
    { date: "06/18", scans: 12, positive: 4 },
    { date: "06/19", scans: 18, positive: 6 },
    { date: "06/20", scans: 15, positive: 5 },
    { date: "06/21", scans: 25, positive: 11 },
    { date: "06/22", scans: 32, positive: 14 },
    { date: "06/23", scans: 28, positive: 9 },
    { date: "06/24", scans: 45, positive: 19 },
  ];

  const diseaseStats = [
    { name: "Normal", value: 120, color: "#14B8A6" },
    { name: "Cataract", value: 65, color: "#6366F1" },
    { name: "Glaucoma", value: 55, color: "#0EA5E9" },
    { name: "Diabetic Retinopathy", value: 44, color: "#EF4444" },
    { name: "Macular Degeneration", value: 24, color: "#F59E0B" },
  ];

  const userGrowths = [
    { month: "Jan", users: 40 },
    { month: "Feb", users: 65 },
    { month: "Mar", users: 95 },
    { month: "Apr", users: 125 },
    { month: "May", users: 172 },
    { month: "Jun", users: 240 },
  ];

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className={cn("flex items-center justify-between gap-4", isRTL && "flex-row-reverse")}>
        <Button variant="ghost" onClick={() => router.push("/admin")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Admin
        </Button>
      </div>

      <div className={cn(isRTL && "text-right")}>
        <h1 className="text-3xl font-extrabold tracking-tight">Platform Analytics & Insights</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review overall scan velocity, model classification distributions, and registered user growth rates.
        </p>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Scan Velocity Chart */}
        <Card className="glass border-border/30 shadow-lg">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-primary" />
              <span>Diagnostic Scan Volume</span>
            </CardTitle>
            <CardDescription>Daily comparison of total scans vs detected conditions</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scanVolumeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip />
                <Legend iconSize={10} verticalAlign="top" height={36} />
                <Bar name="Total Scans" dataKey="scans" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                <Bar name="Conditions Detected" dataKey="positive" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User Growth Line Chart */}
        <Card className="glass border-border/30 shadow-lg">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Users className="h-4 w-4 text-secondary" />
              <span>Registered User Growth</span>
            </CardTitle>
            <CardDescription>Visual growth timeline of registered platform users</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userGrowths}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip />
                <Line type="monotone" name="Total Patients" dataKey="users" stroke="#14B8A6" strokeWidth={2.5} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Pie Chart Classification distribution */}
        <Card className="glass border-border/30 shadow-lg md:col-span-1">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-accent" />
              <span>Classification Breakdown</span>
            </CardTitle>
            <CardDescription>Diagnosis distribution overview</CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex flex-col justify-center items-center">
            <div className="w-full h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diseaseStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {diseaseStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 w-full text-[10px] mt-2">
              {diseaseStats.map((item, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-muted-foreground truncate">{item.name} ({item.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detailed model statistics report */}
        <Card className="glass border-border/30 shadow-lg md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span>AI Classifier Diagnostic Performance</span>
            </CardTitle>
            <CardDescription>OcuNetV4 EfficientNet classification precision ratings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto text-sm">
              <table className="w-full caption-bottom text-xs">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/20">
                    <th className="h-10 px-4 text-left font-semibold text-muted-foreground">Condition Class</th>
                    <th className="h-10 px-4 text-left font-semibold text-muted-foreground">True Positives</th>
                    <th className="h-10 px-4 text-left font-semibold text-muted-foreground">Precision</th>
                    <th className="h-10 px-4 text-left font-semibold text-muted-foreground">Recall Rate</th>
                    <th className="h-10 px-4 text-left font-semibold text-muted-foreground">F1 Score</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: "Normal", tp: 120, prec: "98.2%", rec: "97.5%", f1: "0.978" },
                    { name: "Cataract", tp: 65, prec: "95.4%", rec: "94.8%", f1: "0.951" },
                    { name: "Glaucoma", tp: 55, prec: "96.1%", rec: "95.2%", f1: "0.956" },
                    { name: "Diabetic Retinopathy", tp: 44, prec: "94.8%", rec: "94.2%", f1: "0.945" },
                    { name: "Macular Degeneration", tp: 24, prec: "92.5%", rec: "91.8%", f1: "0.921" },
                  ].map((row, idx) => (
                    <tr key={idx} className="border-b border-border/20 transition-colors hover:bg-muted/40">
                      <td className="p-4 align-middle font-medium">{row.name}</td>
                      <td className="p-4 align-middle text-muted-foreground">{row.tp} cases</td>
                      <td className="p-4 align-middle text-emerald-500 font-bold">{row.prec}</td>
                      <td className="p-4 align-middle text-muted-foreground">{row.rec}</td>
                      <td className="p-4 align-middle font-mono">{row.f1}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
